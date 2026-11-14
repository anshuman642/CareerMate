from typing import List, Literal, Optional

from pydantic import BaseModel, EmailStr, Field, HttpUrl, ValidationInfo, field_validator


class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)
    confirm_password: str = Field(min_length=6, max_length=100)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class StudentProfileCreate(BaseModel):
    course: str
    branch: str
    passout_year: int
    skills: str
    career_goal: str


# ==========================================
# JOB / INTERNSHIP SCHEMAS
# ==========================================


class OpportunityCreate(BaseModel):
    company: str
    role: str
    type: str
    qualification: str
    passing_year: List[str]
    location: str
    salary: Optional[str] = None
    skills: List[str] = Field(default_factory=list)
    description: Optional[str] = None
    apply_url: str
    source: Optional[str] = None


class UserOpportunityCreate(BaseModel):
    type: Literal["job", "internship"]
    company: str = Field(min_length=2, max_length=150)
    role: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=20, max_length=4000)
    apply_url: HttpUrl
    location: str = Field(min_length=2, max_length=150)
    qualification: str = Field(default="", max_length=300)
    passing_year: List[str] = Field(default_factory=list, max_length=10)
    salary: Optional[str] = Field(default=None, max_length=100)
    skills: List[str] = Field(default_factory=list, max_length=30)

    @field_validator("company", "role", "description", "location", "qualification")
    @classmethod
    def trim_text_fields(cls, value: str, info: ValidationInfo) -> str:
        value = value.strip()
        if info.field_name in {"company", "role", "location"} and not value:
            raise ValueError("This field cannot be blank")
        if info.field_name == "description" and len(value) < 20:
            raise ValueError("Please provide at least 20 characters of details")
        return value

    @field_validator("passing_year", "skills")
    @classmethod
    def trim_list_fields(cls, values: List[str]) -> List[str]:
        return [value.strip() for value in values if value.strip()]


class OpportunityResponse(BaseModel):
    company: str
    role: str
    type: str
    qualification: str
    passing_year: List[str]
    location: str
    salary: Optional[str] = None
    skills: List[str] = Field(default_factory=list)
    description: Optional[str] = None
    apply_url: str
    source: Optional[str] = None