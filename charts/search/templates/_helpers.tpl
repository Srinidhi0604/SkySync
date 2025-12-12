{{- define "search.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "search.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "search.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "search.serviceAccountName" -}}
{{ printf "%s-sa" (include "search.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



