# Monitoring SphereVoice

To ensure production reliability and fast debugging for SphereVoice, we recommend integrating the following monitoring stack:

## 1. Error Tracking with Sentry

**Sentry** provides real-time error tracking and performance monitoring.

### Backend (FastAPI) Integration
1. Install the SDK: `pip install sentry-sdk[fastapi]`
2. Initialize in `main.py`:
   ```python
   import sentry_sdk
   
   sentry_sdk.init(
       dsn="YOUR_SENTRY_DSN",
       traces_sample_rate=1.0,
       profiles_sample_rate=1.0,
   )
   ```

### Frontend (React) Integration
1. Install the SDK: `npm install @sentry/react @sentry/tracing`
2. Initialize in `main.tsx` or `index.js`:
   ```javascript
   import * as Sentry from "@sentry/react";
   
   Sentry.init({
     dsn: "YOUR_SENTRY_DSN",
     integrations: [new Sentry.BrowserTracing()],
     tracesSampleRate: 1.0,
   });
   ```

## 2. Metrics with Prometheus and Grafana

To monitor infrastructure and application health:

### Backend Metrics
1. Use `prometheus-fastapi-instrumentator`:
   ```bash
   pip install prometheus-fastapi-instrumentator
   ```
2. Instrument your FastAPI app in `main.py`:
   ```python
   from prometheus_fastapi_instrumentator import Instrumentator
   
   # After defining `app = FastAPI()`
   Instrumentator().instrument(app).expose(app)
   ```
   This exposes a `/metrics` endpoint.

### Infrastructure setup
- Run **Prometheus** via Docker to scrape the `/metrics` endpoint.
- Run **Grafana** via Docker to visualize the data. Provide it the Prometheus data source and build dashboards for request latency, error rates, and container health.

> [!TIP]
> You can add Prometheus and Grafana as services in your `docker-compose.yml` for an all-in-one monitoring solution!
