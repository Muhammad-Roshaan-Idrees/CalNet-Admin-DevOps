# Observability Stack

## Install on Docker Desktop Kubernetes

```powershell
kubectl create namespace monitoring

helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

helm install prometheus prometheus-community/kube-prometheus-stack `
  --namespace monitoring `
  --set grafana.adminPassword=admin123

helm install loki grafana/loki-stack `
  --namespace monitoring `
  -f monitoring/loki-values.yaml

kubectl apply -f monitoring/servicemonitor.yaml
kubectl apply -f monitoring/alert-rule.yaml