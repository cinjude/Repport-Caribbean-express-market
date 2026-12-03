
from decimal import Decimal

from sqlalchemy import Numeric, event

from extensions import db
from .base import enum_column, money, utcnow, ReportAction


class ReportEvent(db.Model):
    __tablename__ = "report_event"

    id = db.Column(db.Integer, primary_key=True)
    report_id = db.Column(db.Integer, db.ForeignKey(
        "register_report.id"), nullable=False, index=True)
    actor_id = db.Column(db.Integer, db.ForeignKey(
        "user.id"), nullable=False)  # who did it
    action = enum_column(ReportAction, default=ReportAction.EDITED)
    note = db.Column(db.String(255))  

    total_sales = db.Column(Numeric(10, 2), nullable=False)
    card_total = db.Column(Numeric(10, 2), nullable=False)
    cash_counted = db.Column(Numeric(10, 2), nullable=False)

    created_at = db.Column(db.DateTime(timezone=True),
                           nullable=False, default=utcnow)

    report = db.relationship(
        "RegisterReport",
        backref=db.backref("events", order_by="ReportEvent.id"),
    )
    actor = db.relationship("User")

    @classmethod
    def record(cls, report, actor, action, note=None):
        row = cls(
            report=report,
            actor=actor,
            action=action,
            note=note,
            total_sales=report.total_sales or Decimal("0.00"),
            card_total=report.card_total or Decimal("0.00"),
            cash_counted=report.cash_counted,
        )
        db.session.add(row)
        return row

    @property
    def cash_expected(self):
        return Decimal(self.total_sales) - Decimal(self.card_total)

    @property
    def difference(self):
        return Decimal(self.cash_counted) - self.cash_expected

    def serialize(self):
        return {
            "id": self.id,
            "action": self.action.value,
            "by": {"id": self.actor.id, "name": self.actor.name, "role": self.actor.role.value}
            if self.actor else None,
            "note": self.note,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "total_sales": money(self.total_sales),
            "card_total": money(self.card_total),
            "cash_expected": money(self.cash_expected),
            "cash_counted": money(self.cash_counted),
            "difference": money(self.difference),
        }

    def __repr__(self):
        return f"<ReportEvent report={self.report_id} {self.action.value}>"


@event.listens_for(ReportEvent, "before_update")
def _block_update(mapper, connection, target):
    raise ValueError("Report history can't be changed.")


@event.listens_for(ReportEvent, "before_delete")
def _block_delete(mapper, connection, target):
    raise ValueError("Report history can't be deleted.")
