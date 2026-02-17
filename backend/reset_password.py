import asyncio
from app.core.database import AsyncSessionLocal
from app.models.user import User
from app.core.security import get_password_hash
from sqlalchemy import select

async def reset_password():
    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(User).limit(1))
            user = result.scalar_one_or_none()
            if user:
                user.hashed_password = get_password_hash("password123")
                await db.commit()
                with open("reset_result.txt", "w") as f:
                    f.write(f"Password reset for {user.email}\n")
            else:
                with open("reset_result.txt", "w") as f:
                    f.write("No users found\n")
    except Exception as e:
        with open("reset_result.txt", "w") as f:
            f.write(f"Error: {e}\n")

if __name__ == "__main__":
    asyncio.run(reset_password())
