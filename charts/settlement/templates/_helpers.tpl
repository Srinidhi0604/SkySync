{{- define "settlement.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "settlement.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "settlement.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "settlement.serviceAccountName" -}}
{{ printf "%s-sa" (include "settlement.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



