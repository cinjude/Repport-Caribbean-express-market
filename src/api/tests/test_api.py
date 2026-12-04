"""R  python -m pytest -q"""
import pytest
from datetime import date
from app import create_app
from config import TestConfig
from extensions import db
from models import Role, User, seed_companies, RegisterBillCount, Role, TransferBillCount, TransferDay, User, seed_companies
#


@pytest.fixture()
def client():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        seed_companies()
        for name, username, role in [("Mgr", "manager", Role.MANAGER),
                                     ("Agent", "agent", Role.TRANSFER_AGENT),
                                     ("Cashier", "cashier", Role.CASHIER)]:
            u = User(name=name, username=username, role=role)
            u.set_password("1234")
            db.session.add(u)
        db.session.commit()
        yield app.test_client()
        db.drop_all()


def login(client, username, password="1234"):
    res = client.post("/api/auth/login",
                      json={"username": username, "password": password})
    assert res.status_code == 200, res.json
    return {"Authorization": f"Bearer {res.json['token']}"}


def test_login(client):
    assert client.post(
        "/api/auth/login", json={"username": "manager", "password": "x"}).status_code == 401
    h = login(client, "Manager")  # usernames are case-insensitive
    assert client.get("/api/auth/me", headers=h).json["role"] == "manager"
    assert client.get("/api/auth/me").status_code == 401


def test_register_report_paper_sheet(client):
    c = login(client, "cashier")
    r = client.post("/api/register-reports/today",
                    headers=c, json={"register_number": "1"})
    assert r.status_code == 201
    rid = r.json["id"]
    assert client.post("/api/register-reports/today",
                       headers=c).status_code == 200  # same report again

    r = client.put(f"/api/register-reports/{rid}", headers=c,
                   json={"total_sales": "4609.40", "card_total": 2753.4})
    assert r.json["cash_expected"] == "1856.00"
    bills = [{"denomination": d, "quantity": q}
             for d, q in {100: 7, 50: 1, 20: 53, 10: 0, 5: 5, 1: 21}.items()]
    r = client.put(
        f"/api/register-reports/{rid}/bills", headers=c, json={"bills": bills})
    assert r.json["cash_counted"] == "1856.00" and r.json["is_balanced"]

    bad = client.put(
        f"/api/register-reports/{rid}", headers=c, json={"card_total": "9999"})
    assert bad.status_code == 400 and bad.json["field"] == "card_total"
    assert client.put(f"/api/register-reports/{rid}", headers=c, json={
                      "total_sales": "1.234"}).status_code == 400

    assert client.post(
        f"/api/register-reports/{rid}/submit", headers=c).json["status"] == "submitted"
    assert client.put(
        f"/api/register-reports/{rid}", headers=c, json={"total_sales": "1"}).status_code == 409

    m = login(client, "manager")
    assert client.post(
        f"/api/register-reports/{rid}/review", headers=m).json["status"] == "reviewed"
    assert client.get("/api/register-reports", headers=m).json["total"] == 1

    a = login(client, "agent")  # transfer agents never see sales reports
    assert client.get("/api/register-reports", headers=a).status_code == 403
    assert client.get(
        f"/api/register-reports/{rid}", headers=a).status_code == 403


def test_transfer_day_paper_sheet(client):
    a = login(client, "agent")
    day = client.post("/api/transfer-days/today", headers=a).json
    did = day["id"]
    entries = {e["company"]["name"]: e["id"] for e in day["entries"]}
    assert len(entries) == 7
    companies = {e["company"]["name"]: e["company"]["id"]
                 for e in day["entries"]}

    for name, cash in {"Girosol": "1792.60", "Vigo": "5751.97", "Ria": "15716.50", "Haiti": "133.00"}.items():
        assert client.put(f"/api/transfer-days/{did}/entries/{entries[name]}", headers=a,
                          json={"cash_amount": cash}).status_code == 200
    assert client.put(f"/api/transfer-days/{did}/entries/{entries['Vigo']}", headers=a,
                      json={"card_amount": "4836"}).status_code == 200
    assert client.put(f"/api/transfer-days/{did}/entries/{entries['Ria']}", headers=a,
                      # Ria takes no card
                      json={"card_amount": "5"}).status_code == 400

    too_big = client.post(f"/api/transfer-days/{did}/refunds", headers=a,
                          json={"company_id": companies["Haiti"], "amount": "500", "reason": "Transfer failed"})
    assert too_big.status_code == 400
    r1 = client.post(f"/api/transfer-days/{did}/refunds", headers=a,
                     json={"company_id": companies["Vigo"], "amount": "3313.99", "reason": "Customer cancelled"})
    r2 = client.post(f"/api/transfer-days/{did}/refunds", headers=a,
                     json={"company_id": companies["Ria"], "amount": "5531.43", "reason": "Transfer failed"})
    assert r1.status_code == r2.status_code == 201
    # cash can't drop below that company's refunds
    assert client.put(f"/api/transfer-days/{did}/entries/{entries['Ria']}", headers=a,
                      json={"cash_amount": "100"}).status_code == 400

    bills = [{"denomination": d, "quantity": q} for d, q in {
        100: 52, 50: 100, 20: 177, 10: 24, 5: 48, 1: 261}.items()]
    client.put(f"/api/transfer-days/{did}/bills",
               headers=a, json={"bills": bills})
    client.post(f"/api/transfer-days/{did}/advances",
                headers=a, json={"person_name": "Jude", "amount": "57"})
    adv = client.post(f"/api/transfer-days/{did}/advances",
                      headers=a, json={"person_name": "Theo", "amount": 10})
    client.put(f"/api/transfer-days/{did}",
               headers=a, json={"change_fund": "14"})

    totals = client.get(f"/api/transfer-days/{did}", headers=a).json["totals"]
    assert totals["expected_cash"] == "14548.65"
    assert totals["counted_cash"] == "14548.00"
    assert totals["difference"] == "-0.65"

    no_note = client.post(f"/api/transfer-days/{did}/close", headers=a)
    assert no_note.status_code == 400 and no_note.json["field"] == "note"
    client.put(f"/api/transfer-days/{did}", headers=a,
               json={"note": "Recounted twice, 65 cents missing."})
    assert client.post(
        f"/api/transfer-days/{did}/close", headers=a).json["status"] == "closed"
    assert client.delete(

        f"/api/advances/{adv.json['id']}", headers=a).status_code == 409

    assert client.post(
        f"/api/refunds/{r1.json['id']}/void", headers=a, json={"reason": "x"}).status_code == 403
    m = login(client, "manager")
    v = client.post(
        f"/api/refunds/{r1.json['id']}/void", headers=m, json={"reason": "Entered twice"})
    assert v.json["is_voided"]
    assert client.get(
        f"/api/transfer-days/{did}", headers=m).json["totals"]["refunds_total"] == "5531.43"

    ov = client.get("/api/overview", headers=m).json
    assert ov["waiting_for_review"][0]["department"] == "money_transfer"
    assert client.post(
        f"/api/transfer-days/{did}/review", headers=m).json["status"] == "reviewed"

    c = login(client, "cashier")
    assert client.get(
        f"/api/transfer-days/{did}", headers=c).status_code == 403
    assert client.get("/api/companies", headers=c).status_code == 403


def test_shift_notes(client):
    m = login(client, "manager")
    a = login(client, "agent")
    c = login(client, "cashier")
    agent_id = client.get("/api/auth/me", headers=a).json["id"]

    note = client.post("/api/shift-notes", headers=m,
                       json={"recipient_id": agent_id, "text": "Drawer short $0.65"})
    assert note.status_code == 201 and note.json["department"] == "money_transfer"
    nid = note.json["id"]

    assert client.get("/api/shift-notes/unread-count",
                      headers=a).json["unread"] == 1

    assert client.get(f"/api/shift-notes/{nid}", headers=c).status_code == 404
    assert client.post("/api/shift-notes", headers=a,
                       json={"recipient_id": 1, "text": "hi"}).status_code == 403

    reply = client.post(
        f"/api/shift-notes/{nid}/replies", headers=a, json={"text": "I recounted."})
    assert reply.json["replies"][0]["recipient"]["name"] == "Mgr"
    client.post(f"/api/shift-notes/{nid}/read", headers=a)
    assert client.get("/api/shift-notes/unread-count",
                      headers=a).json["unread"] == 0
    assert client.get("/api/shift-notes?unread=1",
                      headers=m).json["total"] == 1


def test_users_and_companies(client):
    m = login(client, "manager")
    new = client.post("/api/users", headers=m, json={"name": "Rose", "username": "rose",
                                                     "password": "5678", "role": "cashier"})
    assert new.status_code == 201
    assert client.post("/api/users", headers=m, json={"name": "R", "username": "rose",
                                                      "password": "5678", "role": "cashier"}).status_code == 409
    client.put(f"/api/users/{new.json['id']}",
               headers=m, json={"is_active": False})
    assert client.post(
        "/api/auth/login", json={"username": "rose", "password": "5678"}).status_code == 403
    me = client.get("/api/auth/me", headers=m).json["id"]
    assert client.put(f"/api/users/{me}", headers=m,
                      json={"role": "cashier"}).status_code == 400

    assert client.post("/api/companies", headers=m,
                       json={"name": "vigo"}).status_code == 409
    assert client.post("/api/companies", headers=m,
                       json={"name": "MoneyGram", "sort_order": 8}).status_code == 201
    c = login(client, "cashier")
    assert client.get("/api/users", headers=c).status_code == 403


def test_report_history(client):
    c = login(client, "cashier")
    rid = client.post("/api/register-reports/today", headers=c).json["id"]
    client.put(f"/api/register-reports/{rid}", headers=c,
               json={"total_sales": "100", "card_total": "40"})
    client.put(f"/api/register-reports/{rid}", headers=c,
               json={"total_sales": "100"})
    client.post(f"/api/register-reports/{rid}/submit", headers=c)

    m = login(client, "manager")
    assert client.post(f"/api/register-reports/{rid}/reopen", headers=m,
                       json={}).status_code == 400
    client.post(f"/api/register-reports/{rid}/reopen", headers=m,
                json={"reason": "Sales typed wrong"})
    client.put(f"/api/register-reports/{rid}", headers=c,
               json={"total_sales": "90"})
    client.post(f"/api/register-reports/{rid}/submit", headers=c)
    client.post(f"/api/register-reports/{rid}/review", headers=m)

    events = client.get(
        f"/api/register-reports/{rid}/history", headers=m).json["events"]
    assert [e["action"] for e in events] == [
        "opened", "edited", "submitted", "reopened", "edited", "submitted", "reviewed"]
    assert events[2]["total_sales"] == "100.00"
    assert events[3]["note"] == "Sales typed wrong"
    assert events[3]["by"]["name"] == "Mgr"
    assert client.get(f"/api/register-reports/{rid}/history",
                      headers=c).status_code == 403


def test_transfer_day_history(client):
    a = login(client, "agent")
    did = client.post("/api/transfer-days/today", headers=a).json["id"]
    client.put(f"/api/transfer-days/{did}", headers=a, json={"coins": "2.50"})
    client.put(f"/api/transfer-days/{did}", headers=a,
               json={"coins": "2.50"})  # same: no row
    client.put(f"/api/transfer-days/{did}",
               headers=a, json={"note": "Over 2.50"})
    client.post(f"/api/transfer-days/{did}/close", headers=a)

    m = login(client, "manager")
    assert client.post(f"/api/transfer-days/{did}/reopen", headers=m,
                       json={}).status_code == 400
    client.post(f"/api/transfer-days/{did}/reopen", headers=m,
                json={"reason": "Coins miscounted"})
    client.put(f"/api/transfer-days/{did}", headers=a, json={"coins": "0"})
    client.post(f"/api/transfer-days/{did}/close", headers=a)
    client.post(f"/api/transfer-days/{did}/review", headers=m)

    events = client.get(
        f"/api/transfer-days/{did}/history", headers=m).json["events"]
    assert [e["action"] for e in events] == [
        "opened", "edited", "edited", "closed", "reopened", "edited", "closed", "reviewed"]
    # what it was when FIRST closed
    assert events[3]["counted_cash"] == "2.50"
    assert events[3]["difference"] == "2.50"
    assert events[4]["note"] == "Coins miscounted"
    assert client.get(f"/api/transfer-days/{did}/history",
                      headers=a).status_code == 403


def test_transfer_history_records_money_changes(client):
    a = login(client, "agent")
    # crashed before the model fix
    day = client.post("/api/transfer-days/today", headers=a).json
    did = day["id"]
    ria = next(e for e in day["entries"] if e["company"]["name"] == "Ria")

    client.put(f"/api/transfer-days/{did}/entries/{ria['id']}", headers=a,
               json={"cash_amount": "100"})
    refund = client.post(f"/api/transfer-days/{did}/refunds", headers=a,
                         json={"company_id": ria["company"]["id"], "amount": "40",
                               "reason": "Transfer failed"}).json
    adv = client.post(f"/api/transfer-days/{did}/advances", headers=a,
                      json={"person_name": "Jude", "amount": "5"}).json
    client.delete(f"/api/advances/{adv['id']}", headers=a)

    m = login(client, "manager")
    client.post(f"/api/refunds/{refund['id']}/void",
                headers=m, json={"reason": "Entered twice"})

    events = client.get(
        f"/api/transfer-days/{did}/history", headers=m).json["events"]
    assert [e["action"] for e in events] == [
        "opened", "entry_edited", "refund_added", "advance_added", "advance_removed", "refund_voided"]
    assert events[1]["note"] == "Ria: cash 0.00 -> 100.00"
    assert events[2]["refunds_total"] == "40.00"
    assert events[3]["counted_cash"] == "5.00"
    assert events[4]["counted_cash"] == "0.00"
    assert events[5]["refunds_total"] == "0.00"


def test_user_history(client):
    m = login(client, "manager")
    rose = client.post("/api/users", headers=m, json={
        "name": "Rose", "username": "Rose", "password": "5678", "role": "cashier"}).json
    # saved in lowercase
    assert rose["username"] == "rose"

    client.put(f"/api/users/{rose['id']}", headers=m,
               json={"role": "transfer_agent", "password": "9999"})
    client.put(f"/api/users/{rose['id']}", headers=m,
               json={"name": "Rose"})  # nothing changed
    client.put(f"/api/users/{rose['id']}",
               headers=m, json={"is_active": False})

    events = client.get(
        f"/api/users/{rose['id']}/history", headers=m).json["events"]
    assert [e["action"] for e in events] == [
        "created", "updated", "password_reset", "updated"]
    assert events[1]["note"] == "role cashier -> transfer_agent"
    assert events[2]["by"]["name"] == "Mgr"
    # the PIN is never in the history
    assert "9999" not in str(events)
    assert events[3]["note"] == "disabled"

    c = login(client, "cashier")
    assert client.get(
        f"/api/users/{rose['id']}/history", headers=c).status_code == 403


def test_lists_only_show_your_own(client):
    m = login(client, "manager")
    client.post("/api/users", headers=m, json={
        "name": "Rose", "username": "rose", "password": "5678", "role": "cashier"})
    c = login(client, "cashier")
    rose = login(client, "rose", "5678")

    mine = client.post("/api/register-reports/today", headers=c).json
    hers = client.post("/api/register-reports/today", headers=rose).json

    items = client.get("/api/register-reports", headers=c).json["items"]
    assert [r["id"] for r in items] == [mine["id"]]
    assert client.get(
        f"/api/register-reports/{hers['id']}", headers=c).status_code == 404

    sneaky = client.get(
        f"/api/register-reports?cashier_id={hers['cashier']['id']}", headers=c).json
    assert [r["id"] for r in sneaky["items"]] == [mine["id"]]

    today = mine["report_date"]
    assert client.get("/api/register-reports", headers=m).json["total"] == 2
    assert client.get(f"/api/register-reports?cashier_id={hers['cashier']['id']}",
                      headers=m).json["total"] == 1
    assert client.get(f"/api/register-reports?date={today}&status=draft",
                      headers=m).json["total"] == 2
    assert client.get(f"/api/register-reports?from={today}&to={today}",
                      headers=m).json["total"] == 2
    assert client.get("/api/register-reports?status=banana",
                      headers=m).status_code == 400
    assert client.get("/api/register-reports?date=yesterday",
                      headers=m).status_code == 400

    assert len(client.get("/api/overview",
               headers=m).json["today"]["register_reports"]) == 2


def test_second_agent_cant_use_todays_close(client):
    m = login(client, "manager")
    client.post("/api/users", headers=m, json={
        "name": "Marc", "username": "marc", "password": "5678", "role": "transfer_agent"})
    a = login(client, "agent")
    marc = login(client, "marc", "5678")

    client.post("/api/transfer-days/today", headers=a)
    r = client.post("/api/transfer-days/today", headers=marc)

    assert r.status_code == 409 and "Agent" in r.json["msg"]
    assert client.get("/api/transfer-days", headers=marc).json["total"] == 0
    assert client.get("/api/transfer-days?status=open",
                      headers=m).json["total"] == 1
    assert client.get("/api/transfer-days?status=banana",
                      headers=m).status_code == 400


def test_wrong_order_of_actions(client):
    c = login(client, "cashier")
    a = login(client, "agent")
    m = login(client, "manager")

    rid = client.post("/api/register-reports/today", headers=c).json["id"]
    assert client.post(
        f"/api/register-reports/{rid}/review", headers=m).status_code == 409
    assert client.post(f"/api/register-reports/{rid}/reopen", headers=m,
                       json={"reason": "x"}).status_code == 409

    did = client.post("/api/transfer-days/today", headers=a).json["id"]
    assert client.post(
        f"/api/transfer-days/{did}/review", headers=m).status_code == 409
    assert client.post(f"/api/transfer-days/{did}/reopen", headers=m,
                       json={"reason": "x"}).status_code == 409


def test_bill_count_rules(client):
    c = login(client, "cashier")
    rid = client.post("/api/register-reports/today", headers=c).json["id"]
    url = f"/api/register-reports/{rid}/bills"

    assert client.put(url, headers=c, json={"bills": []}).status_code == 400
    assert client.put(url, headers=c, json={
                      "bills": ["100"]}).status_code == 400
    assert client.put(url, headers=c, json={
        "bills": [{"denomination": 3, "quantity": 1}]}).status_code == 400
    assert client.put(url, headers=c, json={
        # more than 100 is fine
        "bills": [{"denomination": 1, "quantity": 150}]}).status_code == 200

    db.session.delete(RegisterBillCount.query.filter_by(
        report_id=rid, denomination=50).first())
    db.session.commit()
    r = client.put(url, headers=c, json={
                   "bills": [{"denomination": 50, "quantity": 2}]})
    # 150 x $1 + 2 x $50
    assert r.status_code == 200 and r.json["cash_counted"] == "250.00"

    a = login(client, "agent")
    did = client.post("/api/transfer-days/today", headers=a).json["id"]
    turl = f"/api/transfer-days/{did}/bills"
    assert client.put(turl, headers=a, json={
        "bills": [{"denomination": 3, "quantity": 1}]}).status_code == 400
    db.session.delete(TransferBillCount.query.filter_by(
        day_id=did, denomination=50).first())
    db.session.commit()
    r = client.put(turl, headers=a, json={
                   "bills": [{"denomination": 50, "quantity": 2}]})
    assert r.status_code == 200 and r.json["totals"]["bills_total"] == "100.00"


def test_entries_add_column_and_wrong_day(client):
    m = login(client, "manager")
    a = login(client, "agent")
    did = client.post("/api/transfer-days/today", headers=a).json["id"]

    mg = client.post("/api/companies", headers=m,
                     json={"name": "MoneyGram"}).json
    r = client.post(
        f"/api/transfer-days/{did}/entries", headers=a, json={"company_id": mg["id"]})
    assert r.status_code == 201
    assert client.post(f"/api/transfer-days/{did}/entries", headers=a,

                       json={"company_id": mg["id"]}).status_code == 409

    agent = User.query.filter_by(username="agent").first()
    old_day = TransferDay.start(agent, date(2020, 1, 1))
    db.session.add(old_day)
    db.session.commit()
    old_entry_id = old_day.entries[0].id
    assert client.put(f"/api/transfer-days/{did}/entries/{old_entry_id}", headers=a,
                      json={"cash_amount": "1"}).status_code == 404


def test_refund_edit_and_void_rules(client):
    a = login(client, "agent")
    m = login(client, "manager")
    day = client.post("/api/transfer-days/today", headers=a).json
    did = day["id"]
    ria = next(e for e in day["entries"] if e["company"]["name"] == "Ria")
    refunds_url = f"/api/transfer-days/{did}/refunds"

    client.put(f"/api/transfer-days/{did}/entries/{ria['id']}", headers=a,
               json={"cash_amount": "100"})
    ref = client.post(refunds_url, headers=a, json={
        "company_id": ria["company"]["id"], "amount": "40", "reason": "Other"}).json

    assert client.post(refunds_url, headers=a, json={
        "company_id": ria["company"]["id"], "amount": "1", "reason": "Because"}).status_code == 400
    assert client.post(refunds_url, headers=a, json={
        "company_id": 999, "amount": "1"}).status_code == 400

    assert client.put(
        f"/api/refunds/{ref['id']}", headers=a, json={"amount": "50"}).status_code == 403
    assert client.put(
        f"/api/refunds/{ref['id']}", headers=m, json={"amount": "101"}).status_code == 400
    r = client.put(f"/api/refunds/{ref['id']}", headers=m,
                   json={"amount": "100", "reason": "Transfer failed"})
    assert r.status_code == 200 and r.json["amount"] == "100.00"

    client.post(f"/api/refunds/{ref['id']}/void",
                headers=m, json={"reason": "Test"})
    assert client.post(f"/api/refunds/{ref['id']}/void", headers=m,
                       json={"reason": "again"}).status_code == 409
    assert client.put(
        f"/api/refunds/{ref['id']}", headers=m, json={"amount": "10"}).status_code == 409
    assert client.get(refunds_url, headers=a).json == []
    assert len(client.get(
        f"{refunds_url}?include_voided=1", headers=a).json) == 1

    events = client.get(
        f"/api/transfer-days/{did}/history", headers=m).json["events"]
    assert any(e["action"] == "refund_edited" and "40.00 -> 100.00" in e["note"]
               for e in events)


def test_advance_linked_to_a_user(client):
    a = login(client, "agent")
    did = client.post("/api/transfer-days/today", headers=a).json["id"]
    agent_id = client.get("/api/auth/me", headers=a).json["id"]
    url = f"/api/transfer-days/{did}/advances"

    adv = client.post(url, headers=a, json={
        "person_name": "Agent", "amount": "10", "user_id": agent_id}).json
    assert adv["user_id"] == agent_id
    assert client.post(url, headers=a, json={
        "person_name": "X", "amount": "10", "user_id": 999}).status_code == 404


def test_companies_update_and_hide(client):
    m = login(client, "manager")
    a = login(client, "agent")
    companies = client.get("/api/companies", headers=a).json
    assert len(companies) == 7
    vigo = next(c for c in companies if c["name"] == "Vigo")
    ria = next(c for c in companies if c["name"] == "Ria")

    assert client.put(
        f"/api/companies/{ria['id']}", headers=m, json={"name": "VIGO"}).status_code == 409
    assert client.put(
        f"/api/companies/{vigo['id']}", headers=m, json={"name": "Vigo"}).status_code == 200
    assert client.put(
        f"/api/companies/{vigo['id']}", headers=a, json={"name": "X"}).status_code == 403

    assert client.put(f"/api/companies/{ria['id']}", headers=m,
                      json={"is_active": False}).json["is_active"] is False
    assert len(client.get("/api/companies", headers=a).json) == 6
    assert len(client.get(
        "/api/companies?include_inactive=1", headers=m).json) == 7

    day = client.post("/api/transfer-days/today", headers=a).json
    assert "Ria" not in [e["company"]["name"] for e in day["entries"]]


def test_user_rules(client):
    m = login(client, "manager")
    base = {"name": "Rose", "username": "rose",
            "password": "5678", "role": "cashier"}

    assert client.post("/api/users", headers=m,
                       json={**base, "role": "boss"}).status_code == 400
    assert client.post("/api/users", headers=m,
                       json={**base, "password": "12"}).status_code == 400
    assert client.post("/api/users", headers=m,
                       json={**base, "password": "x" * 129}).status_code == 400
    assert client.post("/api/users", headers=m,
                       json={**base, "username": "r!"}).status_code == 400

    rose = client.post("/api/users", headers=m, json=base).json
    assert client.get(
        f"/api/users/{rose['id']}", headers=m).json["username"] == "rose"
    assert len(client.get("/api/users?role=cashier", headers=m).json) == 2

    client.put(f"/api/users/{rose['id']}",
               headers=m, json={"is_active": False})
    assert len(client.get("/api/users?active=1", headers=m).json) == 3

    me = client.get("/api/auth/me", headers=m).json["id"]
    assert client.put(f"/api/users/{me}", headers=m,
                      json={"is_active": False}).status_code == 400


def test_note_rules(client):
    m = login(client, "manager")
    c = login(client, "cashier")
    me = client.get("/api/auth/me", headers=m).json["id"]
    cashier_id = client.get("/api/auth/me", headers=c).json["id"]

    assert client.post("/api/shift-notes", headers=m,
                       json={"recipient_id": me, "text": "hi"}).status_code == 400

    note = client.post("/api/shift-notes", headers=m,
                       json={"recipient_id": cashier_id, "text": "Count again"}).json
    assert note["department"] == "sales_register"

    client.put(f"/api/users/{cashier_id}",
               headers=m, json={"is_active": False})
    assert client.post("/api/shift-notes", headers=m,
                       json={"recipient_id": cashier_id, "text": "hi"}).status_code == 400
