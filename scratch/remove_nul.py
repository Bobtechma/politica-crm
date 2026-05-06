import os
import sys

path = r"\\?\E:\programação\sys politica\nul"
try:
    os.remove(path)
    print(f"Successfully removed {path}")
except Exception as e:
    print(f"Error removing {path}: {e}")
