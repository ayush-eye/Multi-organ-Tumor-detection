# Render and Vercel Deployment

## Render backend

Create a Render Web Service from the repository root.

Build command:

```text
pip install -r requirements.txt && python -m backend.download_models
```

Start command:

```text
gunicorn backend.app:app --bind 0.0.0.0:$PORT --workers 1 --timeout 180
```

Configure these environment variables in Render:

| Variable | Value |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `MONGODB_DB` | `hq2cl` |
| `SECRET_KEY` | Long, random secret used to sign auth tokens |
| `TOKEN_MAX_AGE` | `604800` |
| `FLASK_DEBUG` | `0` |
| `FRONTEND_ORIGIN` | Exact Vercel production origin, e.g. `https://your-app.vercel.app` |
| `MODEL_BRAIN_URL` | Private HTTPS download URL for the brain checkpoint |
| `MODEL_LUNG_URL` | Private HTTPS download URL for the lung checkpoint |
| `MODEL_BREAST_URL` | Private HTTPS download URL for the breast checkpoint |
| `MODEL_LIVER_URL` | Private HTTPS download URL for the liver checkpoint |
| `MODEL_SKIN_URL` | Private HTTPS download URL for the skin checkpoint |

Model URLs must remain valid during each Render build. Store the weights in
private object storage and use HTTPS download URLs (for example, signed URLs).
The downloader places them at:

- `models/brain/best_hybrid_quantum_brain.pth`
- `models/lung/best_classical_cnn_lung.keras`
- `models/breast/BUSI_MobileNetV2_Model.pth`
- `models/liver/mobilenetv2_liver_final.keras`
- `models/skin/skin_disease_ResNet18_11_classes.keras`

Optional SHA-256 verification is supported by setting
`MODEL_BRAIN_SHA256`, `MODEL_LUNG_SHA256`, `MODEL_BREAST_SHA256`,
`MODEL_LIVER_SHA256`, and/or `MODEL_SKIN_SHA256`.

## Vercel frontend

Create a Vercel project from the same repository and set its root directory to
`frontend`. Use `npm run build` as the build command and `dist` as the output
directory. Set this Vercel environment variable, then redeploy:

```text
VITE_API_BASE_URL=https://your-render-service.onrender.com
```

The `frontend/vercel.json` rewrite serves the React app for client-side routes.
The API URL is public configuration; database credentials and signing secrets
belong only in Render environment variables.
