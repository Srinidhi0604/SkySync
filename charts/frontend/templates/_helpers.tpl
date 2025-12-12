{{- define "frontend.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "frontend.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "frontend.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "frontend.serviceAccountName" -}}
{{ printf "%s-sa" (include "frontend.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



