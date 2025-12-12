{{- define "auth.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "auth.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "auth.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "auth.serviceAccountName" -}}
{{ printf "%s-sa" (include "auth.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



