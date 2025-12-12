{{- define "aggregator.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "aggregator.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "aggregator.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "aggregator.serviceAccountName" -}}
{{ printf "%s-sa" (include "aggregator.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



