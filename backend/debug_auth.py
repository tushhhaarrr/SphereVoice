import asyncio
from sqlalchemy import text
from app.core.database import async_session_factory
from app.core.security import hash_password, verify_password
from app.core.config import get_settings

settings = get_settings()


async def debug_login():
    email = "admin@sphere.ai"
    password = "SphereDev2026!"

    print("--- Auth Debugger ---")
    print(f"Current JWT_SECRET_KEY: {settings.JWT_SECRET_KEY}")

    # 1. Generate a fresh hash using live app logic
    correct_hash = hash_password(password)

    async with async_session_factory() as db:
        # 2. Get the hash from the rebranded table using the correct column aliases:
        #    email  -> spectral_identity
        #    password_hash -> credential_hash
        result = await db.execute(
            text(
                "SELECT credential_hash FROM identity_manifests "
                "WHERE spectral_identity = :email"
            ),
            {"email": email},
        )
        db_hash = result.scalar()

        if not db_hash:
            print(f"❌ User {email} not found in identity_manifests.")
            return

        print(f"DB Hash (credential_hash): {db_hash}")
        print(f"New Hash:                  {correct_hash}")

        # 3. Test verification
        match = verify_password(password, db_hash)

        if match:
            print("✅ SUCCESS: Password matches DB hash.")
        else:
            print("❌ FAIL: Password does NOT match DB hash.")
            print("🔄 Updating DB with verified hash now...")
            await db.execute(
                text(
                    "UPDATE identity_manifests SET credential_hash = :ph "
                    "WHERE spectral_identity = :email"
                ),
                {"ph": correct_hash, "email": email},
            )
            await db.commit()
            print(f"✨ DB updated. Try logging in now with: {password}")


if __name__ == "__main__":
    asyncio.run(debug_login())