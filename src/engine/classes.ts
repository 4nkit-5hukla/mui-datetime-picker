export const PICKERS_CLASS_PREFIX = "MU-NI";

export function getPickersUtilityClass(slot: string): string {
  return `${PICKERS_CLASS_PREFIX}-${slot}`;
}

export interface PickersClasses {
  root: string;
  staticWrapper: string;
  field: string;
  input: string;
  openPickerButton: string;
  clearButton: string;
  layout: string;
  toolbar: string;
  toolbarTitle: string;
  shortcuts: string;
  actionBar: string;
  tabs: string;
  calendar: string;
  calendarHeader: string;
  dayCalendar: string;
  monthContainer: string;
  weekDayLabel: string;
  weekNumber: string;
  day: string;
  daySelected: string;
  dayToday: string;
  dayOutsideMonth: string;
  dayDisabled: string;
  dayInRange: string;
  dayRangeStart: string;
  dayRangeEnd: string;
  dayPreview: string;
  dayPreviewStart: string;
  dayPreviewEnd: string;
  monthCalendar: string;
  yearCalendar: string;
  clock: string;
  clockSquareMask: string;
  clockDial: string;
  clockHand: string;
  clockPointer: string;
  clockPin: string;
  clockNumber: string;
  clockNumberSelected: string;
  digitalClock: string;
  digitalClockList: string;
  digitalClockItem: string;
  multiSectionDigitalClock: string;
  rangeField: string;
  rangeCalendar: string;
}

export const pickersClasses: PickersClasses = {
  root: getPickersUtilityClass("root"),
  staticWrapper: getPickersUtilityClass("staticWrapper"),
  field: getPickersUtilityClass("field"),
  input: getPickersUtilityClass("input"),
  openPickerButton: getPickersUtilityClass("openPickerButton"),
  clearButton: getPickersUtilityClass("clearButton"),
  layout: getPickersUtilityClass("layout"),
  toolbar: getPickersUtilityClass("toolbar"),
  toolbarTitle: getPickersUtilityClass("toolbarTitle"),
  shortcuts: getPickersUtilityClass("shortcuts"),
  actionBar: getPickersUtilityClass("actionBar"),
  tabs: getPickersUtilityClass("tabs"),
  calendar: getPickersUtilityClass("calendar"),
  calendarHeader: getPickersUtilityClass("calendarHeader"),
  dayCalendar: getPickersUtilityClass("dayCalendar"),
  monthContainer: getPickersUtilityClass("monthContainer"),
  weekDayLabel: getPickersUtilityClass("weekDayLabel"),
  weekNumber: getPickersUtilityClass("weekNumber"),
  day: getPickersUtilityClass("day"),
  daySelected: getPickersUtilityClass("daySelected"),
  dayToday: getPickersUtilityClass("dayToday"),
  dayOutsideMonth: getPickersUtilityClass("dayOutsideMonth"),
  dayDisabled: getPickersUtilityClass("dayDisabled"),
  dayInRange: getPickersUtilityClass("dayInRange"),
  dayRangeStart: getPickersUtilityClass("dayRangeStart"),
  dayRangeEnd: getPickersUtilityClass("dayRangeEnd"),
  dayPreview: getPickersUtilityClass("dayPreview"),
  dayPreviewStart: getPickersUtilityClass("dayPreviewStart"),
  dayPreviewEnd: getPickersUtilityClass("dayPreviewEnd"),
  monthCalendar: getPickersUtilityClass("monthCalendar"),
  yearCalendar: getPickersUtilityClass("yearCalendar"),
  clock: getPickersUtilityClass("clock"),
  clockSquareMask: getPickersUtilityClass("clockSquareMask"),
  clockDial: getPickersUtilityClass("clockDial"),
  clockHand: getPickersUtilityClass("clockHand"),
  clockPointer: getPickersUtilityClass("clockPointer"),
  clockPin: getPickersUtilityClass("clockPin"),
  clockNumber: getPickersUtilityClass("clockNumber"),
  clockNumberSelected: getPickersUtilityClass("clockNumberSelected"),
  digitalClock: getPickersUtilityClass("digitalClock"),
  digitalClockList: getPickersUtilityClass("digitalClockList"),
  digitalClockItem: getPickersUtilityClass("digitalClockItem"),
  multiSectionDigitalClock: getPickersUtilityClass("multiSectionDigitalClock"),
  rangeField: getPickersUtilityClass("rangeField"),
  rangeCalendar: getPickersUtilityClass("rangeCalendar"),
};

export function joinPickerClasses(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}
