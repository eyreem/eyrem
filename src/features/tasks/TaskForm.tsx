import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { MainButton } from '@/design/MainButton';
import { TextField, type FieldRef } from '@/design/TextField';

import { shortLabel, type Day } from './day';
import { DayPicker } from './DayPicker';
import { FormTop, type FormTopProps } from './FormTop';
import { HourButton } from './HourButton';
import { NAME_MAX } from './plans/plan';
import { cleanTitle, TITLE_MAX, type Task, type TaskDraft } from './task';
import { hourHasPassed } from './time';
import { TimePicker } from './TimePicker';

type Props = {
  today: Day;
  /** Where a new task goes: a day, or a plan and one of its parts. */
  place: Pick<TaskDraft, 'dueDate' | 'planId' | 'part'>;
  placeholder: string;
  /** True once it is saved. What was written stays in the form until then. */
  onSave: (draft: TaskDraft) => Promise<boolean>;
  /** The task to change. Without it, the form writes a new one. */
  task?: Task;
  top?: FormTopProps;
  /** Also asks for the name of the part. A new task then needs one. */
  asksPart?: boolean;
};

/** Writes a task: its words and, if wanted, the hour it rings. A change can also move its day. */
export function TaskForm({ today, place, placeholder, onSave, task, top, asksPart }: Props) {
  const [text, setText] = useState(task?.title ?? '');
  const [part, setPart] = useState(task?.part ?? '');
  const [movedTo, setMovedTo] = useState(task?.dueDate ?? null);
  const [dueTime, setDueTime] = useState(task?.dueTime ?? null);
  const [picking, setPicking] = useState<'day' | 'hour' | null>(null);
  const [saves, setSaves] = useState(0);
  const input = useRef<FieldRef>(null);
  const partInput = useRef<FieldRef>(null);

  const dueDate = task ? movedTo : place.dueDate;

  async function save() {
    const title = cleanTitle(text);
    const partName = asksPart ? cleanTitle(part, NAME_MAX) : place.part;
    if (asksPart && !task && !partName) {
      partInput.current?.focus();
      return;
    }
    if (!title) {
      input.current?.focus();
      return;
    }
    if (await onSave({ title, dueDate, dueTime, planId: place.planId, part: partName })) {
      // The task is written: leave the room to the list, where it now is.
      Keyboard.dismiss();
      setText('');
      setDueTime(null);
      setSaves((count) => count + 1);
    }
  }

  return (
    <View style={styles.form}>
      {top && <FormTop {...top} />}
      {task && (
        // Two equal halves, so a longer date moves nothing.
        <View style={styles.line}>
          <View style={styles.half}>
            <Button
              label={movedTo ? shortLabel(movedTo, today) : 'Pick a day'}
              selected={movedTo !== null}
              onPress={() => setPicking('day')}
            />
          </View>
          <View style={styles.half}>
            <Button
              // Without a day, a task of a plan waits in its plan only.
              label={task.planId ? 'In its plan' : 'Any day'}
              selected={movedTo === null}
              onPress={() => {
                setMovedTo(null);
                // An hour alone means nothing.
                setDueTime(null);
              }}
            />
          </View>
        </View>
      )}
      {asksPart && (
        <View style={styles.line}>
          <TextField
            ref={partInput}
            label="Part"
            placeholder={task ? 'Part of the plan, if any' : 'Name of the part'}
            value={part}
            onChange={setPart}
            max={NAME_MAX}
            autoFocus={!task}
            onDone={() => input.current?.focus()}
          />
        </View>
      )}
      <View style={styles.line}>
        <TextField
          ref={input}
          label="Task"
          placeholder={placeholder}
          value={text}
          onChange={setText}
          max={TITLE_MAX}
          autoFocus={Boolean(task)}
          onDone={() => {
            // "Done" always closes the keyboard. With nothing written, `save` would open it again.
            if (cleanTitle(text)) void save();
          }}
        >
          {/* A new task of a plan has no day yet, so no hour either. */}
          {(task || place.dueDate) && (
            <HourButton
              time={dueTime}
              onPress={() => (dueTime ? setDueTime(null) : setPicking('hour'))}
            />
          )}
        </TextField>
        <MainButton
          icon={task ? 'tick' : 'plus'}
          label={task ? 'Save the task' : 'Add the task'}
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
  half: { flex: 1 },
});
