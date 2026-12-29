import { createDrawerStore } from '$lib/utils/store/createDrawerStore.ts';
import type { NoteDrawerProps } from '../models/NoteDrawerProps.ts';

export const addNoteDrawerStore = createDrawerStore<NoteDrawerProps>();
