from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import Field

from app.schemas.review import ReviewResponse
from app.schemas.base import ApiSchema, EntityResponse, StrictRequest
from app.schemas.clinic import ClinicHttpMinimal
from app.schemas.doctor import DoctorHttpMinimal
from app.schemas.enums import AppointmentStatus
from app.schemas.schedule import Slot
from app.schemas.user import UserResponse


class BookingRequestData(StrictRequest):
    doctor_id: UUID
    slot_id: UUID
    reason_for_visit: Annotated[str | None, Field(max_length=1000)] = None


class CareJourneyResponse(EntityResponse):
    reason_for_visit: str | None = None


class AppointmentConfirmation(EntityResponse):
    scheduled_date: datetime
    created_at: datetime
    status: AppointmentStatus
    care_journey: CareJourneyResponse | None = None


class AppointmentPatientResponse(AppointmentConfirmation):
    slot: Slot
    clinic: ClinicHttpMinimal
    doctor: DoctorHttpMinimal
    review: ReviewResponse | None = None


class AppointmentDoctorResponse(AppointmentConfirmation):
    slot: Slot
    clinic: ClinicHttpMinimal
    patient: UserResponse
    review: ReviewResponse | None = None


class AppointmentFilters(ApiSchema):
    search_query: str | None = None
    appointment_status: AppointmentStatus | None = None
    scheduled_date: datetime | None = None
