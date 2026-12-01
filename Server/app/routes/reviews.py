import logging

import sqlalchemy as sa
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.review import CreateReview
from app.services.AppointmentService import AppointmentService
from app.database.models import Doctor, Patient, Review
from app.features.auth.dependencies import get_current_user
from app.core.exceptions import ConflictError, EntityNotFoundException
from app.schemas.enums import AppointmentStatus, ReviewableEntity
from app.database.entry_async import get_db

router = APIRouter(
    prefix="/reviews",
    tags=["reviews"],
)

logger = logging.getLogger(__name__)


@router.post(
    path="",
    status_code=201,
    # response_model=ReviewResponse
)
async def create_review(
    body: CreateReview,
    current_user: Doctor | Patient = Depends(get_current_user),
    session: AsyncSession = Depends(get_db)
):
    if body.appointment_id:
        # check if this review is with context to an appointment or a general doctor | clinic review.
        stmt = (
            sa.select(Review)
            .where(
                Review.patient_id == current_user.id,
                Review.entity == body.entity,
                Review.entity_id == body.entity_id,
                Review.appointment_id == body.appointment_id
            )
        )

        existing = await session.scalar(stmt)

        if existing is not None:
            raise ConflictError(
                "A review for the doctor has already been recorded against the same appointment.."
            )

        appointment = await AppointmentService.get_for_participant(
            appointment_id=body.appointment_id,
            session=session,
            participant=current_user
        )

        if appointment is None:
            raise EntityNotFoundException(
                "We could not find a matching appointment for your review."
            )

        if appointment.status is not AppointmentStatus.COMPLETED:
            raise ConflictError(
                "You can only review with context to an appointment after it has been completed."
            )

        checks = ((
            body.entity is ReviewableEntity.DOCTOR
            and appointment.doctor_id == body.entity_id
        ) or (
            body.entity is ReviewableEntity.CLINIC
            and appointment.clinic_id == body.entity_id
        ))

        if not checks:
            raise ConflictError(
                "The entity you are trying to review does not match the given appointment context."
            )

        created = Review(
            entity=body.entity,
            entity_id=body.entity_id,
            appointment_id=appointment.id,
            rating=body.rating,
            comment=body.comment,
            patient_id=current_user.id
        )

        session.add(created)

        await session.commit()
        return created
