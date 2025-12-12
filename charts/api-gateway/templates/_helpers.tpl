{{- define "api-gateway.name" -}}
{{ include "api-gateway.chart" . }}
{{- end }}

{{- define "api-gateway.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "api-gateway.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "api-gateway.chart" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "api-gateway.serviceAccountName" -}}
{{ printf "%s-sa" (include "api-gateway.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



