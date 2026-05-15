import os
import sys
from pyngrok import ngrok, conf
from dotenv import load_dotenv
import time

def start_ngrok(ports=[8000]):
    # Load environment variables from .env file
    load_dotenv()
    
    auth_token = os.getenv("NGROK_AUTHTOKEN")
    if auth_token:
        ngrok.set_auth_token(auth_token)
        print("Using provided NGROK_AUTHTOKEN.")
    else:
        print("WARNING: NGROK_AUTHTOKEN not found in .env file.")
        print("Follow instructions at https://dashboard.ngrok.com/get-started/your-authtoken")
        print("Note: Multiple tunnels require a verified account and authtoken.")

    tunnels = []
    try:
        print(f"\n" + "="*50)
        for port in ports:
            name = "Backend" if port == 8000 else "Frontend" if port == 5173 else f"Port {port}"
            public_url = ngrok.connect(port).public_url
            print(f"{name} Public URL: {public_url}")
            tunnels.append(public_url)
        print(f"="*50 + "\n")
        
        # Keep the process alive
        print("Press Ctrl+C to stop the tunnels.")
        while True:
            time.sleep(1)
            
    except Exception as e:
        print(f"Error starting ngrok: {e}")
        if "ERR_NGROK_4018" in str(e):
            print("\nTIP: Free ngrok accounts are limited to 1 tunnel at a time.")
            print("To run both, you may need a paid plan or use separate ngrok commands if you have multiple tokens.")
    finally:
        ngrok.kill()

if __name__ == "__main__":
    # If arguments are provided, use them as ports
    if len(sys.argv) > 1:
        try:
            target_ports = [int(p) for p in sys.argv[1:]]
            start_ngrok(target_ports)
        except ValueError:
            print("Usage: python ngrok_setup.py [port1] [port2] ...")
    else:
        # Default: just backend or both if specified? 
        # For "run for both", I'll default to 8000 and 5173.
        start_ngrok([8000, 5173])
