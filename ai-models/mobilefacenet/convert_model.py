# ai-models/mobilefacenet/convert_model.py
"""
MobileFaceNet Keras Model Construction and INT8 Quantization Script.
Converts a MobileFaceNet architecture to optimized TFLite for edge devices.
Outputs 'mobilefacenet.tflite' (~5MB with INT8 quantization, input 112x112x3, output 128-D embedding).
"""

import os
import numpy as np

# Suppress tf warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

try:
    import tensorflow as tf
    from tensorflow.keras import layers, Model
except ImportError:
    print("TensorFlow is not installed. Please run: pip install tensorflow")
    exit(1)

def conv_block(x, filters, kernel_size, strides, padding='same', name='conv'):
    """Standard Convolution block with Batch Normalization and PReLU"""
    x = layers.Conv2D(filters, kernel_size, strides=strides, padding=padding, use_bias=False, name=f'{name}_conv')(x)
    x = layers.BatchNormalization(name=f'{name}_bn')(x)
    x = layers.PReLU(shared_axes=[1, 2], name=f'{name}_prelu')(x)
    return x

def linear_conv_block(x, filters, kernel_size, strides, padding='same', name='linear_conv'):
    """Linear Convolution block with Batch Normalization (no activation)"""
    x = layers.Conv2D(filters, kernel_size, strides=strides, padding=padding, use_bias=False, name=f'{name}_conv')(x)
    x = layers.BatchNormalization(name=f'{name}_bn')(x)
    return x

def depthwise_conv_block(x, kernel_size, strides, padding='same', name='dw_conv'):
    """Depthwise convolution block with BN and PReLU"""
    x = layers.DepthwiseConv2D(kernel_size, strides=strides, padding=padding, use_bias=False, name=f'{name}_dwconv')(x)
    x = layers.BatchNormalization(name=f'{name}_bn')(x)
    x = layers.PReLU(shared_axes=[1, 2], name=f'{name}_prelu')(x)
    return x

def depthwise_separable_bottleneck(x, in_filters, out_filters, strides, expansion_factor, name):
    """MobileFaceNet depthwise separable bottleneck block with residual connections"""
    expanded_filters = in_filters * expansion_factor
    
    # 1x1 Convolution expansion
    conv = conv_block(x, expanded_filters, (1, 1), strides=(1, 1), name=f'{name}_expand')
    
    # Depthwise 3x3 Convolution
    dw = depthwise_conv_block(conv, (3, 3), strides=strides, name=f'{name}_dw')
    
    # 1x1 Convolution projection
    proj = linear_conv_block(dw, out_filters, (1, 1), strides=(1, 1), name=f'{name}_project')
    
    # Skip connection if strides are 1 and filters match
    if strides == (1, 1) and in_filters == out_filters:
        return layers.add([x, proj], name=f'{name}_add')
    
    return proj

def build_mobilefacenet(input_shape=(112, 112, 3), embedding_size=128):
    """Build Keras MobileFaceNet architecture"""
    img_input = layers.Input(shape=input_shape, name='input_face')
    
    # Stem Block
    x = conv_block(img_input, 64, (3, 3), strides=(2, 2), name='stem')
    
    # Depthwise Separable Conv
    x = depthwise_conv_block(x, (3, 3), strides=(1, 1), name='dw_stem')
    
    # Bottlenecks
    x = depthwise_separable_bottleneck(x, 64, 64, strides=(2, 2), expansion_factor=2, name='bottleneck_1')
    x = depthwise_separable_bottleneck(x, 64, 64, strides=(1, 1), expansion_factor=2, name='bottleneck_2')
    x = depthwise_separable_bottleneck(x, 64, 64, strides=(1, 1), expansion_factor=2, name='bottleneck_3')
    x = depthwise_separable_bottleneck(x, 64, 64, strides=(1, 1), expansion_factor=2, name='bottleneck_4')
    x = depthwise_separable_bottleneck(x, 64, 64, strides=(1, 1), expansion_factor=2, name='bottleneck_5')
    
    x = depthwise_separable_bottleneck(x, 64, 128, strides=(2, 2), expansion_factor=4, name='bottleneck_6')
    x = depthwise_separable_bottleneck(x, 128, 128, strides=(1, 1), expansion_factor=2, name='bottleneck_7')
    x = depthwise_separable_bottleneck(x, 128, 128, strides=(1, 1), expansion_factor=2, name='bottleneck_8')
    x = depthwise_separable_bottleneck(x, 128, 128, strides=(1, 1), expansion_factor=2, name='bottleneck_9')
    x = depthwise_separable_bottleneck(x, 128, 128, strides=(1, 1), expansion_factor=2, name='bottleneck_10')
    x = depthwise_separable_bottleneck(x, 128, 128, strides=(1, 1), expansion_factor=2, name='bottleneck_11')
    
    x = depthwise_separable_bottleneck(x, 128, 128, strides=(2, 2), expansion_factor=4, name='bottleneck_12')
    x = depthwise_separable_bottleneck(x, 128, 128, strides=(1, 1), expansion_factor=2, name='bottleneck_13')
    
    # Global Depthwise Convolution (GDConv) replacing Global Average Pooling
    x = conv_block(x, 512, (1, 1), strides=(1, 1), name='gdconv_expand')
    x = layers.DepthwiseConv2D(kernel_size=(7, 7), strides=(1, 1), padding='valid', use_bias=False, name='gdconv_dw')(x)
    x = layers.BatchNormalization(name='gdconv_bn')(x)
    
    # Flatten & Embedding Layer
    x = layers.Flatten(name='flatten')(x)
    x = layers.Dense(embedding_size, use_bias=False, name='embedding_dense')(x)
    embedding = layers.BatchNormalization(name='embedding_bn')(x)
    
    # L2 Normalization (CRITICAL for Cosine Similarity)
    normalized_embedding = layers.Lambda(lambda t: tf.math.l2_normalize(t, axis=1), name='l2_norm')(embedding)
    
    return Model(img_input, normalized_embedding, name='MobileFaceNet')

def representative_data_gen():
    """Generates representative inputs for full INT8 quantization"""
    for _ in range(100):
        # 100 random noise images resembling preprocessed facial frames [-1, 1]
        data = np.random.uniform(-1.0, 1.0, (1, 112, 112, 3)).astype(np.float32)
        yield [data]

def main():
    print("--------------------------------------------------")
    print("Building MobileFaceNet Keras Model Architecture...")
    model = build_mobilefacenet()
    model.summary()
    
    # Save base Keras model
    keras_path = "mobilefacenet_base.h5"
    model.save(keras_path)
    print(f"Saved base model to {keras_path}")
    
    print("\nStarting TFLite Conversion with INT8 Quantization...")
    # Initialize converter
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    
    # Enable full INT8 quantization optimizations
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    converter.representative_dataset = representative_data_gen
    
    # Enforce full integer inputs/outputs for ultimate device acceleration
    converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
    converter.inference_input_type = tf.float32
    converter.inference_output_type = tf.float32
    
    tflite_model = converter.convert()
    
    # Save optimized tflite model
    tflite_path = "mobilefacenet.tflite"
    with open(tflite_path, "wb") as f:
        f.write(tflite_model)
        
    print("--------------------------------------------------")
    print(f"SUCCESS: Quantized TFLite Model saved to: {os.path.abspath(tflite_path)}")
    print(f"Model File Size: {os.path.getsize(tflite_path) / (1024 * 1024):.2f} MB")
    print("--------------------------------------------------")

if __name__ == "__main__":
    main()
