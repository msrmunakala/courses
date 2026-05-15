import sys
import traceback

try:
    import motor.motor_asyncio
    print("Motor imported successfully!")
except Exception as e:
    print("Error importing motor:")
    traceback.print_exc()
