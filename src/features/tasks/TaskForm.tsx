import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/design/Button';
import { IconButton } from '@/design/IconButton';
import { useLook } from '@/design/look';
import { MainButton } from '@/design/MainButton';
import { FONTS, Text } from '@/design/Text';

import { shortLabel, type Day } from './day';
import { DayPicker } from './DayPicker';
import { HourButton } from './HourButton';
import { cleanTitle, TITLE_MAX, type Task, type TaskDraft } from './task';
import { hourHasPassed } from './time';
import { TimePicker } from './TimePicker';

type Props = {
  /** The day on the screen. A new task goes there. */
  day: Day;
  today: Day;
  /** True once it is saved. What was written stays in the form until then. */
  onSave: (draft: TaskDraft) => Promise<boolean>;
  /** The task to change. Without it, the form writes a new one. */
  editing?: { task: Task; onRemove: () => void; onCancel: () => void };
};

/** Writes a task: its words and, if wanted, the hour it rings. A change can also move its day. */
export function TaskForm({ day, today, onSave, editing }: Props) {
  const { palette } = useLook();
  const [text, setText] = useState(editing?.task.title ?? '');
  const [movedTo, setMovedTo] = useState(editing?.task.dueDate ?? null);
  const [dueTime, setDueTime] = useState(editing?.task.dueTime ?? null);
  const [picking, setPicking] = useState<'day' | 'hour' | null>(null);
  const [saves, setSaves] = useState(0);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // Nothing new can be done on a day that is over, so it is for today.
  const newDay = day < today ? today : day;
  const dueDate = editing ? movedTo : newDay;

  // Android's back button hides the keyboard but leaves the field focused, and React Native does
  // not open the keyboard for a field that is focused already. So the field lets go too.
  useEffect(() => {
    const hidden = Keyboard.addListener('keyboardDidHide', () => input.current?.blur());
    return () => hidden.remove();
  }, []);

  async function save() {
    const title = cleanTitle(text);
    if (!title) {
      input.current?.focus();
      return;
    }
    if (await onSave({ title, dueDate, dueTime, planId: null, part: null })) {
      // The task is written: leave the room to the list, where it now is.
      Keyboard.dismiss();
      setText('');
      setDueTime(null);
      setSaves((count) => count + 1);
    }
  }

  return (
    <View style={styles.form}>
      {editing && (
        <>
          <View style={styles.line}>
            <Text variant="strong" role="heading" style={styles.fill}>
              Change this task
            </Text>
            <Button label="Remove" onPress={editing.onRemove} />
            <IconButton icon="close" label="Cancel" onPress={editing.onCancel} />
          </View>
          {/* Two equal halves, so a longer date moves nothing. */}
          <View style={styles.line}>
            <View style={styles.fill}>
              <Button
                label={movedTo ? shortLabel(movedTo, today) : 'Pick a day'}
                selected={movedTo !== null}
                onPress={() => setPicking('day')}
              />
            </View>
            <View style={styles.fill}>
              <Button
                label="Any day"
                selected={movedTo === null}
                onPress={() => {
                  setMovedTo(null);
                  // An hour alone means nothing.
                  setDueTime(null);
                }}
              />
            </View>
          </View>
        </>
      )}
      <View style={styles.line}>
        <View style={[styles.fill, styles.field, { backgroundColor: palette.surface }]}>
          <TextInput
            ref={input}
            accessibilityLabel="Task"
            placeholder={newDay === today ? 'Add a task' : `Add to ${shortLabel(newDay, today)}`}
            placeholderTextColor={palette.soft}
            value={text}
            onChangeText={setText}
            maxLength={TITLE_MAX}
            autoFocus={Boolean(editing)}
            returnKeyType="done"
            onSubmitEditing={() => {
              // "Done" always closes the keyboard. With nothing written, `save` would open it again.
              if (cleanTitle(text)) void save();
            }}
            selectionColor={palette.accent}
            style={[styles.fill, styles.input, { color: palette.text }]}
          />
          <HourButton
            time={dueTime}
            onPress={() => (dueTime ? setDueTime(null) : setPicking('hour'))}
          />
        </View>
        <MainButton
          icon={editing ? 'tick' : 'plus'}
          label={editing ? 'Save the task' : 'Add the task'}
          onPress={save}
          successes={saves}
        />
      </View>
      {picking === 'hour' && (
        <TimePicker
          // An hour without a day is an hour of today.
          isPossible={(time) => !hourHasPassed(dueDate ?? today, time, new Date())}
          onChoose={(time) => {
            setMovedTo(dueDate ?? today);
            setDueTime(time);
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
        />
      )}
      {picking === 'day' && (
        <DayPicker
          chosen={movedTo}
          today={today}
          from={today}
          onChoose={(chosen) => {
            setMovedTo(chosen);
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 10, paddingTop: 8, paddingHorizontal: 20 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fill: { flex: 1 },
  field: { flexDirection: 'row', alignItems: 'center', borderRadius: 14 },
  input: {
    // Browsers give an input a width of its own, too wide for a small screen.
    minWidth: 0,
    minHeight: 54,
    paddingLeft: 16,
    paddingVertical: 8,
    fontFamily: 'HankenGrotesk_400Regular' satisfies keyof typeof FONTS,
    fontSize: 17,
  },
});
