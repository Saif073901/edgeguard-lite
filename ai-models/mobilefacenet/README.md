# MobileFaceNet Model Integration Guide

This folder contains architectural details, configuration files, and Python scripts to prepare and compile the **MobileFaceNet** facial recognition neural network into an optimized **TensorFlow Lite (TFLite)** format for EdgeGuard Lite.

## Model Specifications

| Parameter | Value |
|-----------|-------|
| **Base Architecture** | MobileFaceNet CNN |
| **Number of Parameters** | ~0.99M |
| **Input Shape** | `(1, 112, 112, 3)` RGB crop |
| **Output Shape** | `(1, 128)` Float32 embedding vector |
| **Normalization** | L2 Normalization (integrated inside the model) |
| **Size (Quantized)** | **~5.2 MB** |
| **Average Latency (on Device)** | **~12ms** (mid-range Android) |

## Preprocessing Requirements

The input image must be normalized using this exact formula:
$$\text{Pixel}_{\text{normalized}} = \frac{\text{Pixel} - 127.5}{128.0}$$

This maps the values from `[0, 255]` to the `[-1.0, 1.0]` floating-point range expected by the network.

## Run Conversion locally

To build the architecture and run full INT8 post-training quantization:

```bash
# Install dependencies
pip install tensorflow numpy

# Run compilation & quantization script
python convert_model.py
```

The script builds the MobileFaceNet architecture using deepwise separable bottlenecks, attaches an L2 Normalization layer to guarantee that the output embedding sits on a hypersphere (simplifying similarity matching to a dot product), performs representative dataset calibrations, and outputs the optimized `mobilefacenet.tflite` model.
