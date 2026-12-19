# Monitoring

The observability stack runs in the `observability` namespace on Docker Desktop Kubernetes. It was installed with Helm using the `prometheus-community/prometheus`, `grafana/grafana`, and `grafana/loki-stack` charts. Promtail is enabled by the Loki stack to collect pod logs. These instructions upgrade the existing releases; do not reinstall or remove the stack.

Check the installed release names and namespaces with:

```powershell
helm list -n observability
kubectl get pods -n observability
```

## Configure Prometheus

Apply the scrape job and active alert rule to the existing `prometheus` release:

```powershell
helm upgrade prometheus prometheus-community/prometheus `
  --namespace observability `
  -f monitoring/prometheus-values.yaml
```

Wait for the server pod to restart:

```powershell
kubectl get pods -n observability | Select-String prometheus-server
```

Port-forward Prometheus, then open `http://localhost:9090/targets` and confirm `calnet-admin` is UP. Check `http://localhost:9090/alerts` for `High5xxErrorRate`.

```powershell
kubectl port-forward -n observability svc/prometheus-server 9090:80
```

The alert fires when the 5xx error rate exceeds 5% for 2 minutes. Its active rule is loaded from `prometheus-values.yaml`; `alert-rule.yaml` is provided as documentation/future Prometheus Operator configuration only.

## Grafana dashboard and datasources

The Grafana datasources should use these in-cluster URLs:

- Prometheus: `http://prometheus-server.observability.svc.cluster.local`
- Loki: `http://loki.observability.svc.cluster.local:3100`

Get the Grafana admin password from the existing Kubernetes Secret; it is not stored in this repository:

```powershell
kubectl get secret -n observability grafana -o jsonpath="{.data.admin-password}" | base64 --decode
```

Open Grafana at `http://localhost:32631`, or port-forward its service:

```powershell
kubectl port-forward -n observability svc/grafana 3000:80
```

Sign in as `admin` with the retrieved password. Import `monitoring/grafana-dashboard.json` using **Dashboards → New → Import → Upload dashboard JSON file**. Choose the provisioned Prometheus and Loki datasources if Grafana prompts for datasource mapping. The dashboard contains request rate, 5xx error rate, CPU/memory, and CalNet pod logs.

## Local verification

The admin Service exposes `/metrics` on NodePort 30080. Confirm metrics are available:

```powershell
curl http://localhost:30080/metrics
```

In Grafana, confirm the Loki query `{namespace="default", pod=~"calnet-admin.*"}` returns CalNet Admin pod logs.

Capture these screenshots after verifying the live cluster and save them in `docs/screenshots/`:

- `11-metrics-prometheus.png`: `/metrics` output alongside Prometheus `/targets` showing `calnet-admin` UP.
- `12-grafana-dashboard.png`: the dashboard with all four panels visible.
- `13-alert-rule.png`: Prometheus `/alerts` or the Grafana alert page showing `High5xxErrorRate` (5xx > 5% for 2m).
