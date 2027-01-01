import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { BackHandler } from 'react-native';

import {
  button,
  checkbox,
  chooseHour,
  emptyTasks,
  fixDate,
  heading,
  input,
  weekday,
  write,
} from '../taskScreen';
import { inTransaction } from '@/db/database';
import { phone } from '../testNotifications';

// The phone says Thursday 31 December 2026.
beforeEach(async () => {
  fixDate();
  phone.reset();
  await emptyTasks();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const planInput = () => screen.getByLabelText('Plan');
const partInput = () => screen.getByLabelText('Part');
const tab = (name: string) => screen.getByRole('tab', { name });

async function openPlans() {
  const app = await renderRouter('./src/app', { initialUrl: '/plans' });
  await waitFor(() => expect(planInput()).toBeOnTheScreen());
  return app;
}

/** Names a new plan. The app then goes to its page. */
async function makePlan(name: string) {
  await fireEvent.changeText(planInput(), name);
  await fireEvent.press(button('Add the plan'));
  await waitFor(() => expect(heading(name)).toBeOnTheScreen());
}

async function makePart(name: string, firstTask: string) {
  await fireEvent.press(button('New part'));
  await fireEvent.changeText(partInput(), name);
  await write(firstTask);
}

describe('the list of plans', () => {
  it('invites to name one when there is none', async () => {
    await openPlans();
    expect(screen.getByText('No plans yet')).toBeOnTheScreen();
    expect(tab('Plans')).toBeSelected();

    await fireEvent.press(button('Add the plan'));
    expect(screen).toHavePathname('/plans');
  });

  it('says how far each plan is, and keeps the finished ones below', async () => {
    const { unmount } = await openPlans();
    await makePlan('New flat');
    await write('Find a street');
    await write('Call the owner');
    await fireEvent.press(checkbox('Find a street'));
    await waitFor(() => expect(checkbox('Find a street')).toBeChecked());

    await fireEvent.press(button('Back'));
    expect(screen).toHavePathname('/plans');
    await makePlan('Trip to Fes');
    await write('Buy the tickets');
    await fireEvent.press(checkbox('Buy the tickets'));
    await waitFor(() => expect(checkbox('Buy the tickets')).toBeChecked());

    // Also after a restart.
    await unmount();
    await openPlans();
    expect(button('New flat, 1 of 2 tasks done')).toBeOnTheScreen();
    expect(screen.getByText('50%')).toBeOnTheScreen();
    expect(heading('Completed')).toBeOnTheScreen();
    expect(button('Trip to Fes, 1 of 1 task done')).toBeOnTheScreen();
  });

  it('goes to the tasks and back with the bar, and forgets what was said', async () => {
    await openPlans();
    await makePlan('New flat');
    expect(screen.getByText('Plan added')).toBeOnTheScreen();

    await fireEvent.press(tab('Tasks'));
    expect(screen).toHavePathname('/tasks');
    expect(screen.queryByText('Plan added')).toBeNull();
    await fireEvent.press(tab('Plans'));
    expect(screen).toHavePathname('/plans');
    expect(button('New flat, No tasks yet')).toBeOnTheScreen();
  });
});

describe('a plan', () => {
  it('starts empty, then counts its tasks', async () => {
    await openPlans();
    await makePlan('Interview prep');
    expect(screen.getByText('An empty plan')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Ring at…' })).toBeNull();

    await write('Send my CV');
    await write('Review DNS');
    await write('Learn Node');
    expect(screen.getByText('0 of 3 tasks done')).toBeOnTheScreen();

    await fireEvent.press(checkbox('Review DNS'));
    await waitFor(() => expect(screen.getByText('1 of 3 tasks done')).toBeOnTheScreen());
    expect(screen.getByText('33%')).toBeOnTheScreen();
    // A finished task keeps its place.
    expect(screen.getAllByRole('checkbox').map((one) => one.props.accessibilityLabel)).toEqual([
      'Send my CV',
      'Review DNS',
      'Learn Node',
    ]);

    await fireEvent.press(button('Undo'));
    await waitFor(() => expect(screen.getByText('0 of 3 tasks done')).toBeOnTheScreen());
  });

  it('gets another name', async () => {
    await openPlans();
    await makePlan('Interview');
    await fireEvent.press(button('Change this plan'));
    expect(planInput()).toHaveDisplayValue('Interview');
    await fireEvent.changeText(planInput(), 'Interview prep');
    await fireEvent.press(button('Save the plan'));
    await waitFor(() => expect(heading('Interview prep')).toBeOnTheScreen());

    await fireEvent.press(button('Undo'));
    await waitFor(() => expect(heading('Interview')).toBeOnTheScreen());
  });

  it('can be removed: its tasks stay, and Undo brings all of it back', async () => {
    await openPlans();
    await makePlan('Interview');
    await makePart('Backend', 'Learn Node');
    await fireEvent.press(button('Change this plan'));
    await fireEvent.press(button('Remove'));

    await waitFor(() => expect(screen.getByText(/^Plan removed/)).toBeOnTheScreen());
    expect(screen).toHavePathname('/plans');
    expect(screen.getByText('No plans yet')).toBeOnTheScreen();

    await fireEvent.press(button('Undo'));
    await waitFor(() => expect(button('Interview, 0 of 1 task done')).toBeOnTheScreen());
    await fireEvent.press(button('Interview, 0 of 1 task done'));
    await waitFor(() => expect(button('Backend')).toBeOnTheScreen());

    await fireEvent.press(button('Change this plan'));
    await fireEvent.press(button('Remove'));
    await waitFor(() => expect(screen).toHavePathname('/plans'));
    await fireEvent.press(tab('Tasks'));
    expect(heading('Any day')).toBeOnTheScreen();
    expect(checkbox('Learn Node')).toBeOnTheScreen();
  });

  it('that does not exist leads to the list', async () => {
    await renderRouter('./src/app', { initialUrl: '/plans/forged' });
    await waitFor(() => expect(planInput()).toBeOnTheScreen());
    expect(screen).toHavePathname('/plans');
  });
});

describe('a part', () => {
  it('is made with its first task, and the next ones follow', async () => {
    await openPlans();
    await makePlan('Interview');
    await fireEvent.press(button('New part'));
    await fireEvent.changeText(input(), 'Learn Node');
    await fireEvent.press(button('Add the task'));
    // It has no name yet.
    expect(screen.queryByRole('checkbox')).toBeNull();

    await fireEvent.changeText(partInput(), 'Backend');
    await write('Learn Node');
    expect(button('Backend')).toBeOnTheScreen();
    expect(button('Add to Backend')).toBeSelected();
    expect(input()).toHaveProp('placeholder', 'Add to Backend');

    await fireEvent.press(button('Add to Backend'));
    expect(input()).toHaveProp('placeholder', 'Add a task');
  });

  it('is joined when its name is already there', async () => {
    await openPlans();
    await makePlan('Interview');
    await makePart('Backend', 'Learn Node');
    await makePart('backend', 'Learn SQL');
    expect(screen.getAllByRole('button', { name: /^backend$/i })).toHaveLength(1);
  });

  it('folds, and opens again when a task is added there', async () => {
    await openPlans();
    await makePlan('Interview');
    await makePart('Backend', 'Learn Node');
    await fireEvent.press(button('Backend'));
    expect(button('Backend')).toBeCollapsed();
    expect(screen.queryByRole('checkbox')).toBeNull();
    // Otherwise the next task would be written where nobody sees it.
    expect(button('Add to Backend')).not.toBeSelected();

    await fireEvent.press(button('Add to Backend'));
    expect(button('Backend')).toBeExpanded();
    await write('Learn SQL');
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });

  it('can change for a task, and is gone with its last one', async () => {
    await openPlans();
    await makePlan('Interview');
    await makePart('Bakend', 'Learn Node');
    await fireEvent.press(button('Change Learn Node'));
    await fireEvent.changeText(partInput(), 'Backend');
    await fireEvent.press(button('Save the task'));
    await waitFor(() => expect(button('Backend')).toBeOnTheScreen());
    expect(screen.queryByRole('button', { name: 'Bakend' })).toBeNull();

    await fireEvent.press(button('Change Learn Node'));
    await fireEvent.changeText(partInput(), '');
    await fireEvent.press(button('Save the task'));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Backend' })).toBeNull());
    expect(checkbox('Learn Node')).toBeOnTheScreen();
  });
});

describe('a task of a plan', () => {
  it('waits in its plan until it has a day, then is also in Tasks with the name of its plan', async () => {
    await openPlans();
    await makePlan('Interview');
    await write('Learn Node');
    await fireEvent.press(tab('Tasks'));
    expect(screen.queryByRole('checkbox')).toBeNull();

    await act(async () => router.back());
    await fireEvent.press(button('Interview, 0 of 1 task done'));
    await fireEvent.press(button('Change Learn Node'));
    expect(button('In its plan')).toBeSelected();
    await chooseHour('18', '30');
    expect(button('Today')).toBeSelected();
    await fireEvent.press(button('Save the task'));
    await waitFor(() => expect(button('Change Learn Node, Today')).toBeOnTheScreen());
    expect(phone.timesAsked).toBe(1);

    await fireEvent.press(tab('Tasks'));
    expect(button('Change Learn Node, 18:30, Interview')).toBeOnTheScreen();
    await fireEvent.press(checkbox('Learn Node'));
    await waitFor(() => expect(checkbox('Learn Node')).toBeChecked());
    await fireEvent.press(tab('Plans'));
    expect(button('Interview, 1 of 1 task done')).toBeOnTheScreen();
  });

  it('keeps its plan and its part when it changes in Tasks', async () => {
    await openPlans();
    await makePlan('Interview');
    await makePart('Backend', 'Learn Node');
    await fireEvent.press(button('Change Learn Node'));
    await chooseHour('18', '30');
    await fireEvent.press(button('Save the task'));
    await waitFor(() => expect(button('Change Learn Node, Today')).toBeOnTheScreen());

    await fireEvent.press(tab('Tasks'));
    await fireEvent.press(button(/^Change Learn Node/));
    expect(screen.queryByLabelText('Part')).toBeNull();
    await fireEvent.changeText(input(), 'Learn Node well');
    await fireEvent.press(button('Save the task'));
    await waitFor(() => expect(checkbox('Learn Node well')).toBeOnTheScreen());

    await fireEvent.press(tab('Plans'));
    await fireEvent.press(button('Interview, 0 of 1 task done'));
    expect(button('Backend')).toBeOnTheScreen();
    expect(checkbox('Learn Node well')).toBeOnTheScreen();
  });
});

it('writes a task for a day without touching the plans', async () => {
  await openPlans();
  await makePlan('Interview');
  await fireEvent.press(tab('Tasks'));
  await fireEvent.press(weekday(/^Saturday/));
  await write('Call Omar');
  await fireEvent.press(tab('Plans'));
  expect(button('Interview, No tasks yet')).toBeOnTheScreen();
});

it('leaves a change with the back button of the phone, not the plan', async () => {
  const listen = jest.spyOn(BackHandler, 'addEventListener');
  await openPlans();
  await makePlan('Interview');
  await fireEvent.press(button('Change this plan'));
  const pressBack = listen.mock.calls.at(-1)?.[1] as () => boolean;
  await act(async () => expect(pressBack()).toBe(true));
  expect(screen.queryByLabelText('Plan')).toBeNull();
  expect(heading('Interview')).toBeOnTheScreen();
});

it('keeps the name when saving a plan fails', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await openPlans();
  await inTransaction((db) => db.execAsync('ALTER TABLE activity RENAME TO lost'));
  await fireEvent.changeText(planInput(), 'Interview');
  await fireEvent.press(button('Add the plan'));
  await waitFor(() => expect(screen.getByText(/This was not saved/)).toBeOnTheScreen());
  expect(planInput()).toHaveDisplayValue('Interview');
  expect(screen).toHavePathname('/plans');
  await inTransaction((db) => db.execAsync('ALTER TABLE lost RENAME TO activity'));
});
