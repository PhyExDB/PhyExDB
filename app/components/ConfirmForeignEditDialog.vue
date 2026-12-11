//Alert Dialog Window to confirm if user wants to edit the experiment
<script lang="ts" setup>
const { header, message, onEdit } = defineProps({
  header: {
    type: String,
    default: "Bist du dir sicher?",
    required: false,
  },
  message: {
    type: String,
    default: "Das ist nicht dein Experiment. Willst du es wirklich bearbeiten?",
    required: false,
  },
  onEdit: {
    type: Function,
    required: true,
  },
})
const visible = defineModel<boolean>()
</script>

<template>
  <AlertDialog :open="visible">
    <AlertDialogContent class="max-h-full overflow-auto">
      <AlertDialogHeader>
        <AlertDialogTitle>{{ header }}</AlertDialogTitle>
        <AlertDialogDescription>
          {{ message }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel @click="visible = false">
          Abbrechen
        </AlertDialogCancel>
        <AlertDialogAction
          class="hover:bg-destructive hover:text-destructive-foreground"
          @click="visible = false; onEdit()"
        >
          Bearbeiten
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<style>

</style>
