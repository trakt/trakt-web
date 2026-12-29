<script lang="ts">
  import DateInput from "$lib/components/date-time/_internal/DateInput.svelte";
  import type { DatePickerProps } from "./models/DatePickerProps";

  const {
    value,
    label,
    onChange,
    disabled,
    required,
  }: Omit<DatePickerProps, "maxDate"> = $props();
</script>

<DateInput type="date" {onChange} {value} {label} {disabled} {required} />
