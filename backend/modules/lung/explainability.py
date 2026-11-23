"""
Lung Explainability
===================
The lung pipeline uses a TensorFlow/Keras CNN. Grad-CAM is currently
generated only for PyTorch models with a residual backbone; the Flask
analyze route skips heatmap generation for Keras models.
"""
