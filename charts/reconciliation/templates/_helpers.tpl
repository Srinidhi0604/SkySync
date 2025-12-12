{{- define "reconciliation.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "reconciliation.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "reconciliation.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "reconciliation.serviceAccountName" -}}
{{ printf "%s-sa" (include "reconciliation.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



