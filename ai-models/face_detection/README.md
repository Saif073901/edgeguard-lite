# MediaPipe BlazeFace Face Detector

EdgeGuard Lite uses Google MediaPipe's **BlazeFace** (short-range model) for high-speed, sub-millisecond face localization on the camera viewfinder before embedding extraction.

## Model Specifications

- **Input Dimension**: `128 x 128 x 3` (RGB)
- **Output Dimensions**:
  - **Bounding Boxes**: A tensor representing localized bounding boxes containing normalized `[y_min, x_min, y_max, x_max]`.
  - **Keypoints / Landmarks**: Six specific 2D coordinates representing left eye, right eye, nose tip, mouth center, left ear tragus, and right ear tragus.
- **Inference Time**: **< 2ms** on modern mobile hardware (CPU/GPU).
- **Size**: **~1.1 MB**

## Anchor Configuration
- Short-range face detection uses a grid of anchors optimized for objects close to the camera (0.1m - 2.0m).
- Uses Depthwise Separable convolutions with custom double bottlenecks to capture scale features rapidly.

## Keypoint Mapping Reference

```
      (Left Eye)   (Right Eye)
         [0]          [1]

               [2] (Nose Tip)

               [3] (Mouth Center)

[4] (Left Ear)             [5] (Right Ear)
```

These keypoints are critical for **Liveness Verification** (checking yaw/pitch head rotations) and **Blink Verification** (using landmarks around the eyes to calculate Eye Aspect Ratios).
