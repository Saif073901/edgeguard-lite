# Hackathon Live Demo Script

This script guides you through the live demonstration of **EdgeGuard Lite** to secure first prize. Ensure your device is pre-loaded with the mobile app and Next.js dashboard.

## 📱 Phase A: The Offline Challenge (Airplane Mode)

### Step 1: The Disconnect
* **Action**: Toggle **Airplane Mode ON** on the mobile device. Open the EdgeGuard Lite app.
* **Visual**: The splash screen completes, showing a royal black dashboard. The top status bar reveals a gold badge: **`OFFLINE MODE ACTIVE`**.
* **Talking Point**: *"Judges, we are beginning our demo in 100% Airplane Mode, representing a remote toll bypass or national highway network dark zone. As you can see, the app immediately alerts us that offline mode is active."*

### Step 2: Employee Enrollment
* **Action**: Click **Register User**. Enter employee details:
  * Name: `Amit Chaudhury`
  * ID: `NHAI-EMP-304`
  * Dept: `Highways Development`
* **Action**: Click **Capture Face**. The camera opens with a gold face-crop guide. Align your face. Click Capture.
* **Visual**: A scanning indicator reveals **`EMBEDDING GENERATED`** and **`AES-256 SECURED`**. The app displays an enrollment success card.
* **Talking Point**: *"We will now enroll a new highway engineer. The system captures the face, extracts the 128-dimensional embedding in volatile memory, encrypts it using AES-256, and writes it directly to SQLite — all without sending a single byte to the internet."*

### Step 3: Verified Face Matching
* **Action**: Navigate back to dashboard, click **Verify User**. Point the camera at Amit's face.
* **Visual**: Live face tracking brackets enclose the face. An animated gold scan line slides vertically.
* **Talking Point**: *"Now, let's execute authentication. The camera isolates the face, and our tracking brackets follow head motion at 30 FPS."*

### Step 4: Liveness Challenge — Eye Blink
* **Action**: The screen displays a challenge prompt: **`BLINK TWICE`**. User blinks.
* **Visual**: The Eye Aspect Ratio (EAR) indicator reflects eye closures. First blink registers; second blink registers. **`LIVENESS: PASS`** displays.
* **Talking Point**: *"To guarantee security, the app prompts a random liveness challenge. We are asked to blink twice. The system monitors the Eye Aspect Ratio in real time. Liveness passes."*

### Step 5: Successful Authentication
* **Visual**: A green success overlay animates, accompanied by a clean haptic pulse. The screen shows:
  * **MATCH**: `98.8%`
  * **LIVENESS**: `PASS`
  * **SPOOF RISK**: `LOW`
* **Talking Point**: *"In under 350 milliseconds, the face is successfully verified against SQLite references. The transaction is complete."*

### Step 6: Spoof Mitigation Test
* **Action**: Open a photo of Amit on another phone. Hold it up to the EdgeGuard camera.
* **Visual**: Brackets target the face, but the challenge prompt displays **`TURN HEAD LEFT`**. The photo cannot turn.
* **Visual**: The liveness check fails. The screen flashes an orange warning: **`SPOOF RISK: HIGH`** and **`VERIFICATION REJECTED (PHOTO ATTACK)`**.
* **Talking Point**: *"Now, let's attempt a spoof attack using a digital printed photo. The system prompts to 'Turn Head Left'. The static photo cannot respond, and our texture check registers high blur variance. The attack is rejected instantly."*

### Step 7: Checking SQLite Local Logs
* **Action**: Navigate to **Logs**.
* **Visual**: We see a scrollable list showing:
  * Amit's successful verification (green badge)
  * The blocked spoof attempt (red/orange badge)
  * A gold cloud icon with a slash, indicating these logs are **`PENDING SYNC`**.
* **Talking Point**: *"All logs, including the forensic spoof details, are saved locally in SQLite, marked as unsynced."*

---

## ☁️ Phase B: The Connection & Real-Time Sync

### Step 8: Reconnecting the Edge
* **Action**: Toggle **Airplane Mode OFF**. Restore Wi-Fi/cellular connection.
* **Visual**: Within 3 seconds, the gold offline badge changes to a green badge: **`SYSTEM ONLINE`**.
* **Talking Point**: *"Now, our highway officer drives into cell tower range. We turn Airplane Mode off. The network monitor immediately hooks the live connection."*

### Step 9: Automatic Synchronized Upload
* **Visual**: A synchronization loader animates. The logs update: the gold cloud slash icons turn into solid green checkmarks, displaying **`SYNCED`**.
* **Talking Point**: *"The background Sync Manager awakes, reads the SQLite write-ahead queue, and uploads the unsynced logs and the new user enrollment to our cloud Supabase backend in sequence."*

### Step 10: Live Dashboard Update
* **Action**: Switch view to Next.js Web Dashboard.
* **Visual**: In real time (without manual browser refresh), the total verifications counter increments, and the spoof chart shows an added "Photo Attack" slice.
* **Talking Point**: *"Instantly, our Next.js dashboard aggregates the transaction data. Supabase Realtime pushed the edge events to our console, giving organization directors real-time visibility."*
