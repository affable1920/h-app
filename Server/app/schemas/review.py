from typing import Annotated
from uuid import UUID

from pydantic import ConfigDict, Field

from app.schemas.base import ApiSchema, EntityResponse, StrictRequest
from app.schemas.enums import ReviewableEntity

Rating = Annotated[
    int,
    Field(le=5, ge=0)
]


class ReviewBase(ApiSchema):
    entity_id: UUID
    entity: ReviewableEntity
    appointment_id: UUID | None = None
    rating: Rating
    comment: str | None = None


class ReviewResponse(
    EntityResponse,
    ReviewBase
):
    patient_id: UUID
    model_config = ConfigDict(use_enum_values=True)


class CreateReview(
    StrictRequest,
    ReviewBase
):
    ...
