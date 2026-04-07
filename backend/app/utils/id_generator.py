def generate_student_id(batch: str, dept: str, count: int):
    return f"{batch}{dept}{str(count).zfill(3)}"