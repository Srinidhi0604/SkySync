{{- define "ledger.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "ledger.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "ledger.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "ledger.serviceAccountName" -}}
{{ printf "%s-sa" (include "ledger.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



