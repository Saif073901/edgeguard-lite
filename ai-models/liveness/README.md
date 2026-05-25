# Active Liveness Verification and Anti-Spoofing Protocols

To guarantee security against printed photos, video replay attacks, and dynamic screen re-projection, EdgeGuard Lite implements an ultra-lightweight **Active Liveness Challenge-Response** engine utilizing real-time face keypoint analytics.

## 1. Blink Verification via Eye Aspect Ratio (EAR)

Blink detection monitors the vertical and horizontal landmarks of the eyelids. 

The EAR formula is computed as:
$$\text{EAR} = \frac{||p_2 - p_6|| + ||p_3 - p_5||}{2 ||p_1 - p_4||}$$

```
     p2     p3
     • ───── •
   /           \
p1 •           • p4
   \           /
     • ───── •
     p6     p5
```

- When the eyes are open, the EAR stays roughly constant at `0.28 - 0.35`.
- During a blink, EAR rapidly drops below `0.22` and returns back to baseline.
- The system checks for **two complete, successive eye blinks** inside the challenge timeframe.

## 2. Head Rotation Verification (Pose Estimation)

Head movements are derived from the BlazeFace landmark projections.

- **Yaw Angle** (horizontal rotation): Tracks horizontal distances between the outer tragus landmarks and the nose tip.
- **Pitch Angle** (vertical nodding): Evaluates vertical offsets between the eyes line and the nose tip.

### Challange Commands
- `TURN_LEFT`: User must rotate their head left. The yaw angle must exceed $+18^\circ$.
- `TURN_RIGHT`: User must rotate their head right. The yaw angle must fall below $-18^\circ$.

## 3. Texture Analysis (Blur and Flatness Check)

To block static paper presentations, we evaluate image focus quality on the cropped facial segment via **Laplacian Variance Analysis**:

$$\text{Blur Score} = \sigma^2(\nabla^2 I)$$

Static paper pictures scanned by standard mobile camera systems exhibit high frequency blur and lack depth, yielding a blur metric below the threshold ($\text{Blur Score} < 80.0$). This flags high spoof risk instantly.
