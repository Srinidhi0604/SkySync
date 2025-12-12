{{- define "booking.name" -}}
{{ .Chart.Name }}
{{- end }}

{{- define "booking.fullname" -}}
{{ printf "%s-%s" .Release.Name (include "booking.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "booking.serviceAccountName" -}}
{{ printf "%s-sa" (include "booking.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}



