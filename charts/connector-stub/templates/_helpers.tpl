{{- define "connector-stub.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "connector-stub.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "connector-stub.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "connector-stub.serviceAccountName" -}}
{{ printf "%s-sa" (include "connector-stub.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



