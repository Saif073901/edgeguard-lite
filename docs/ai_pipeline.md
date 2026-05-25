# Edge AI Facial Verification Pipeline

EdgeGuard Lite executes its complete artificial intelligence authentication flow locally in less than 1 second. Below is a breakdown of the processing steps.

## Pipeline Flow Chart

```
  Camera Viewfinder Feed (30 FPS)
                 │
                 ▼
     [ MediaPipe BlazeFace ] ──▶ Bounding Box & 6 Landmarks
                 │
                 ▼
      [ Face Landmark Align ] ──▶ Aligns eyes horizontally, crops to 112x112
                 │
                 ▼
     [ Liveness Checks ] ──▶ Evaluates EAR (Blinks) and Pitch/Yaw (Head Turns)
                 │
                 ▼
     [ MobileFaceNet CNN ] ──▶ Runs INT8 Inference, generates 128-D Vector
                 │
                 ▼
  [ Cosine Similarity Engine ] ──▶ Compares against SQLite reference vector
                 │
                 ▼
        [ Match Decision ] ──▶ Returns match percentage (Similarity * 100)
```

## 1. Frame Acquisition and Bounding Box
- The front-facing camera captures RGB frames.
- **BlazeFace** locates the facial coordinates and isolates the regions of interest (RoIs) while outputting six landmarks (eyes, ears, nose tip, mouth).

## 2. Eyes Rotation Alignment
- If the user tilts their head, verification accuracy falls.
- We align the cropped face by calculating the angle $\theta$ between the left eye $E_l(x_1, y_1)$ and right eye $E_r(x_2, y_2)$:

$$\theta = \arctan2(y_2 - y_1, x_2 - x_1) \times \frac{180}{\pi}$$

- The cropped facial region is rotated by $-\theta$ around the nose tip, yielding an upright facial crop, and resized to `112x112` RGB.

## 3. Embedding Vector Generation
- The normalized `112x112` face segment is loaded into the **MobileFaceNet TFLite** runtime.
- The model extracts spatial features via residual bottleneck blocks and outputs a 128-D vector.
- The integrated L2 Normalization ensures the vector magnitude equals exactly $1.0$ ($||V||_2 = 1.0$).

## 4. Hypersphere Cosine Comparison
- Since reference vector $A$ and live vector $B$ are L2-normalized, their **Cosine Similarity** is equivalent to their **Dot Product**:

$$\text{Similarity}(A, B) = \cos(\theta) = \sum_{i=1}^{128} A_i \cdot B_i$$

- If $\text{Similarity} \ge 0.65$, identity is **VERIFIED** (translating to a Match Confidence $\ge 98\%$).
- If $\text{Similarity} < 0.65$, identity is rejected.
