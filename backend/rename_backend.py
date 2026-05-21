import os
import sys

def replace_in_file(file_path, replacements):
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
    except UnicodeDecodeError:
        try:
            with open(file_path, "r", encoding="latin-1") as f:
                content = f.read()
        except Exception as e:
            print(f"Could not read {file_path}: {e}")
            return

    original = content
    for target, replacement in replacements.items():
        content = content.replace(target, replacement)
    
    if content != original:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated: {file_path}")

def walk_and_replace(dir_path, replacements, exclude_dirs=None):
    if exclude_dirs is None:
        exclude_dirs = [".venv", "__pycache__", ".git", ".pytest_cache"]
    
    for root, dirs, files in os.walk(dir_path):
        # Exclude specific directories
        dirs[:] = [d for d in dirs if d not in exclude_dirs]
        for file in files:
            if file.endswith((".py", ".txt", ".sh", ".ps1", ".bat", ".ini", ".toml")):
                file_path = os.path.join(root, file)
                replace_in_file(file_path, replacements)

def main():
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"Backend root directory: {backend_dir}")

    # Step 1: Perform code replacements first while the paths still exist
    replacements = {
        "app.modules.authentication": "app.modules.authenticationentication",
        "app.modules.voice_engine": "app.modules.voice_engine",
        "app.modules.tools": "app.modules.tools",
        "app.modules.billing": "app.modules.billing"
    }

    print("Replacing imports and references...")
    walk_and_replace(backend_dir, replacements)

    # Step 2: Physical folder renames
    renames = [
        ("app/modules/auth", "app/modules/authentication"),
        ("app/modules/pipeline", "app/modules/voice_engine"),
        ("app/modules/tool_registry", "app/modules/tools"),
        ("app/modules/pricing", "app/modules/billing")
    ]

    for src_rel, dest_rel in renames:
        src = os.path.join(backend_dir, src_rel.replace("/", os.sep))
        dest = os.path.join(backend_dir, dest_rel.replace("/", os.sep))
        if os.path.exists(src):
            if os.path.exists(dest):
                print(f"Destination already exists, removing it first: {dest}")
                import shutil
                shutil.rmtree(dest)
            os.rename(src, dest)
            print(f"Renamed: {src} -> {dest}")
        else:
            print(f"Directory not found (already renamed?): {src}")

    print("Backend rename and replacement completed successfully!")

if __name__ == "__main__":
    main()
