import copy

import pytest

from app.database.seed import seed
from app.services.content_validation import MAX_TOPICS, validate
from app.services.data_loader import load_json


def test_login_wrong_password_rejected(client):
    assert client.post("/api/admin/login", json={"password": "nope"}).status_code == 401


def test_login_correct_password_issues_token(client):
    response = client.post("/api/admin/login", json={"password": "test-admin-password"})
    assert response.status_code == 200
    assert response.json()["token"]


def test_content_requires_admin_login(client):
    assert client.get("/api/admin/content/crop_rates.json").status_code == 401


def test_unknown_content_file_rejected(client, admin_headers):
    assert client.get("/api/admin/content/not_a_file.json", headers=admin_headers).status_code == 404


def test_crop_forecast_requires_admin_login(client):
    assert client.get("/api/admin/crop-forecast").status_code == 401


def test_crop_forecast_covers_wheat_cotton_sugarcane_only(client, admin_headers):
    items = client.get("/api/admin/crop-forecast", headers=admin_headers).json()["items"]
    assert {item["crop_id"] for item in items} == {"wheat", "cotton", "sugarcane"}
    for item in items:
        assert item["low"] <= item["high"]
        assert len(item["history"]) == item["n_years"]


def test_content_roundtrip_and_cache_invalidation(client, admin_headers, isolated_content_dir):
    original = client.get("/api/admin/content/crop_rates.json", headers=admin_headers).json()["content"]
    updated = copy.deepcopy(original)
    updated["crops"][0]["rates"]["sukkur"]["rate"] = 12345

    put = client.put(
        "/api/admin/content/crop_rates.json", json={"content": updated}, headers=admin_headers
    )
    assert put.status_code == 200
    assert put.json()["content"]["crops"][0]["rates"]["sukkur"]["rate"] == 12345

    # load_json's cache was cleared, so a fresh read (as the conversation engine does) sees the edit.
    assert load_json("crop_rates.json")["crops"][0]["rates"]["sukkur"]["rate"] == 12345


def test_farmers_list_requires_admin_login(client):
    assert client.get("/api/admin/farmers").status_code == 401


def test_farmers_list(client, db, admin_headers):
    seed(db, farmers=5)
    response = client.get("/api/admin/farmers?limit=3", headers=admin_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 5
    assert len(data["items"]) == 3
    assert all("farmer_id" in item for item in data["items"])


def test_farmers_search_and_pagination(client, db, admin_headers):
    seed(db, farmers=12)
    everyone = client.get("/api/admin/farmers?limit=100", headers=admin_headers).json()

    # Pages don't overlap and together cover every farmer.
    page1 = client.get("/api/admin/farmers?limit=5&offset=0", headers=admin_headers).json()["items"]
    page3 = client.get("/api/admin/farmers?limit=5&offset=10", headers=admin_headers).json()["items"]
    assert len(page1) == 5 and len(page3) == 2
    assert not {f["farmer_id"] for f in page1} & {f["farmer_id"] for f in page3}

    # Search by the 8-character id prefix shown in the dashboard.
    target = everyone["items"][3]
    found = client.get(f"/api/admin/farmers?q={target['farmer_id'][:8]}", headers=admin_headers).json()
    assert found["total"] == 1 and found["items"][0]["farmer_id"] == target["farmer_id"]

    # Search by language name, and by district; the total counts only matches.
    urdu = client.get("/api/admin/farmers?q=urdu", headers=admin_headers).json()
    assert urdu["total"] == sum(1 for f in everyone["items"] if f["language"] == "ur")
    district = next(f["district"] for f in everyone["items"] if f["district"])
    in_district = client.get(f"/api/admin/farmers?q={district}", headers=admin_headers).json()
    assert in_district["total"] == sum(1 for f in everyone["items"] if f["district"] == district)

    assert client.get("/api/admin/farmers?q=zzzz-nothing", headers=admin_headers).json()["total"] == 0


def _get(client, headers, filename):
    return client.get(f"/api/admin/content/{filename}", headers=headers).json()["content"]


def _put(client, headers, filename, content):
    return client.put(f"/api/admin/content/{filename}", json={"content": content}, headers=headers)


@pytest.mark.parametrize("filename", ["credit_info.json", "certifications.json", "knowledge_base.json", "crop_rates.json"])
def test_current_content_passes_validation(filename):
    assert validate(filename, load_json(filename)) == []


def test_menu_label_too_long_for_whatsapp_is_rejected(client, admin_headers, isolated_content_dir):
    content = _get(client, admin_headers, "credit_info.json")
    bad = copy.deepcopy(content)
    bad["programmes"][0]["label"]["en"] = "A label far too long for a WhatsApp list row"

    res = _put(client, admin_headers, "credit_info.json", bad)

    assert res.status_code == 422
    assert any("label" in p and "WhatsApp allows 24" in p for p in res.json()["detail"]["problems"])
    # Nothing was written.
    assert load_json("credit_info.json") == content


def test_missing_translation_and_duplicate_id_are_rejected(client, admin_headers, isolated_content_dir):
    bad = _get(client, admin_headers, "certifications.json")
    bad["certifications"][0]["summary"]["sd"] = "  "
    bad["certifications"][1]["id"] = bad["certifications"][0]["id"]

    problems = _put(client, admin_headers, "certifications.json", bad).json()["detail"]["problems"]

    assert any("summary: sd text is missing" in p for p in problems)
    assert any("is used twice" in p for p in problems)


def test_too_many_topics_for_one_menu_is_rejected():
    data = copy.deepcopy(load_json("credit_info.json"))
    while len(data["programmes"]) <= MAX_TOPICS:
        extra = copy.deepcopy(data["programmes"][0])
        extra["id"] = f"extra{len(data['programmes'])}"
        data["programmes"].append(extra)
    assert any("at most" in p for p in validate("credit_info.json", data))


def test_knowledge_entry_needs_keywords_and_known_source():
    data = copy.deepcopy(load_json("knowledge_base.json"))
    data["entries"][0]["keywords"] = {}
    data["entries"][1]["source"] = "nowhere"
    problems = validate("knowledge_base.json", data)
    assert any("needs at least one keyword" in p for p in problems)
    assert any("unknown source 'nowhere'" in p for p in problems)


def test_valid_edit_is_saved(client, admin_headers, isolated_content_dir):
    content = _get(client, admin_headers, "knowledge_base.json")
    content["entries"][0]["answer"]["en"] = "Sow wheat in November."

    assert _put(client, admin_headers, "knowledge_base.json", content).status_code == 200
    assert load_json("knowledge_base.json")["entries"][0]["answer"]["en"] == "Sow wheat in November."
