import { useSharedState } from '@/app/SharedStateProvider';
import PlannerSection from '@/components/planner/PlannerSchedule/PlannerSection';
import { useSnackbar } from '@/contexts/SnackbarContext';
import type { SectionsData } from '@/modules/fetchSections';
import { useSearchresults } from '@/modules/plannerFetch';
import { parseTime } from '@/modules/timeUtils';
import {
  convertToCourseOnly,
  removeSection,
  searchQueryLabel,
  searchQueryMultiSectionSplit,
  type SearchQuery,
} from '@/types/SearchQuery';
import React from 'react';
import PreviewSectionGroup from './PreviewSectionGroup';

// hours shown (24-hour time)
export const START_HOUR = 8;
export const END_HOUR = 22;
// days shown (0 = sunday -> 6 = Saturday)
// NOTE: IF YOU CHANGE THESE PLEASE ALSO CHANGE THE REPEAT NUMBERS (5 and 13)
//        IN THE TAILWIND CSS GRID SPECIFICATION (outer div in PlannerSchedule)
export const START_DAY = 1;
export const END_DAY = 6;
export const numHours = END_HOUR - START_HOUR;
export const numDays = END_DAY - START_DAY;
export const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

interface HourRowProps {
  key: number;
  hour: number;
}

function HourRow(props: HourRowProps) {
  return (
    <div
      style={
        {
          '--row-start-row': props.hour + 2 - START_HOUR,
        } as React.CSSProperties
      }
      className={`grid row-span-1 row-start-[var(--row-start-row)] col-span-full grid-rows-subgrid grid-cols-subgrid`}
    >
      <p
        className={`text-[0.8125rem] text-white dark:text-haiti col-span-1 col-start-1 bg-royal dark:bg-cornflower-300 border-t px-1 text-right`}
      >
        {props.hour > 12 ? props.hour - 12 : props.hour}:00
        {props.hour >= 12 ? 'PM' : 'AM'}
      </p>
      <div className="col-start-2 col-span-full bg-white dark:bg-black border-t border-gray-300 dark:border-gray-600">
        <div className="relative top-1/4 col-span-full border-t border-gray-100 dark:border-gray-800"></div>
        <div className="relative top-1/2 col-span-full border-t border-gray-200 dark:border-gray-700"></div>
        <div className="relative top-3/4 col-span-full border-t border-gray-100 dark:border-gray-800"></div>
      </div>
    </div>
  );
}

export default function PlannerSchedule() {
  const {
    planner,
    plannerColorMap,
    previewCourses,
    setPlannerSection,
    latestSemester,
  } = useSharedState();

  const { showConflictMessage } = useSnackbar();

  const allResults = useSearchresults(planner);
  const latestSections = allResults.map((r) =>
    r.isSuccess
      ? r.data.sections.filter(
          (s) => s.academic_session.name === latestSemester,
        )
      : [],
  ); // all the sections for each course in the planner for the latest semester

  return (
    <div
      className={`w-full h-[calc(100vh-2rem)] grid grid-flow-row grid-cols-[max-content_repeat(6,minmax(0,1fr))] overflow-auto rounded-2xl grid-rows-[max-content_repeat(14,minmax(0,1fr))]`}
    >
      {/*Weekday Headers*/}
      <div className="grid col-span-full grid-flow-row bg-royal dark:bg-cornflower-300 grid-cols-subgrid grid-rows-subgrid">
        <div className="col-span-1 h-min"></div>
        {DAYS.slice(START_DAY, END_DAY + 1).map((x, i) => (
          <p
            key={i}
            className="text-sm text-white dark:text-haiti col-span-1 border-l text-center h-min overflow-hidden"
          >
            {x}
          </p>
        ))}
      </div>
      {/*Times on the side*/}
      {[...Array(numHours)].map((x, i) => (
        <HourRow key={i} hour={i + START_HOUR} />
      ))}

      {/* Preview Sessions Overlay */}
      {(() => {
        // Collect all sections from all courses into a flat array
        const allSections: SectionsData = [];

        const selectedSections = planner
          .map((searchQuery) => searchQueryMultiSectionSplit(searchQuery))
          .flatMap((queries, idx) => {
            return queries.map((query) => {
              return latestSections[idx].find(
                (section) =>
                  section.section_number.toLowerCase() ===
                  query.sectionNumber?.toLowerCase(),
              );
            });
          })
          .filter((section) => typeof section !== 'undefined');

        previewCourses.forEach((previewCourse) => {
          // filter out sections that are already selected
          const filteredSections: SectionsData = latestSections
            .flatMap((s) => s)
            .filter(
              (sec, idx, self) =>
                self.findIndex((s) => sec._id == s._id) == idx,
            )
            .filter(
              (section) =>
                section.course_details &&
                section.course_details[0] &&
                section.course_details[0].subject_prefix ===
                  previewCourse.prefix &&
                section.course_details[0].course_number ===
                  previewCourse.number &&
                (!previewCourse.profFirst ||
                  (section.professor_details &&
                    section.professor_details.find(
                      (p) =>
                        p.first_name == previewCourse.profFirst &&
                        p.last_name == previewCourse.profLast,
                    ))),
            );

          // Add all sections to the flat array
          filteredSections.forEach((section) => {
            if (allSections.find((s) => s._id == section._id) === undefined)
              allSections.push(section);
          });
        });

        // Now group the flat array by meeting times
        const groupedSectionsTemp = allSections.reduce(
          (acc, section) => {
            const key = section.meetings
              .map(
                (meeting) =>
                  meeting.meeting_days.sort().join(',') +
                  meeting.start_time +
                  meeting.end_time,
              )
              .join('-');
            if (!acc[key]) {
              acc[key] = { sections: [], selected: undefined };
            }
            acc[key].sections.push(section);
            return acc;
          },
          {} as Record<
            string,
            { sections: SectionsData; selected?: SectionsData[number] }
          >,
        );

        selectedSections.forEach((section) => {
          const key = section.meetings
            .map(
              (meeting) =>
                meeting.meeting_days.sort().join(',') +
                meeting.start_time +
                meeting.end_time,
            )
            .join('-');
          if (key in groupedSectionsTemp) {
            groupedSectionsTemp[key].selected = section;
            groupedSectionsTemp[key].sections = groupedSectionsTemp[
              key
            ].sections.filter((s) => section._id != s._id);
          } else {
            groupedSectionsTemp[key] = { sections: [], selected: section };
          }
        });

        const groupedSections = Object.values(groupedSectionsTemp);
        type Occurrence = {
          groupIndex: number;
          meetingIndex: number;
          day: string;
          startTime: string;
          endTime: string;
          scoot: number;
        };

        const occurrences = groupedSections.flatMap(
          (sectionGroup, groupIndex) => {
            const section = sectionGroup.selected ?? sectionGroup.sections[0];
            return section.meetings.flatMap((meeting, meetingIndex) =>
              meeting.meeting_days.map((day) => ({
                groupIndex,
                meetingIndex,
                day,
                startTime: meeting.start_time,
                endTime: meeting.end_time,
                scoot: 0,
              })),
            );
          },
        );

        occurrences.sort(
          (a, b) =>
            parseTime(a.startTime, [a.day]) - parseTime(b.startTime, [b.day]) ||
            parseTime(b.endTime, [b.day]) - parseTime(a.endTime, [a.day]) ||
            a.groupIndex - b.groupIndex, // break ties with the group index so occurrences from the same group are treated similarly
        );

        const overlaps = (a: Occurrence, b: Occurrence) =>
          a.day === b.day &&
          a.startTime &&
          a.endTime &&
          b.startTime &&
          b.endTime &&
          parseTime(a.startTime, [a.day]) < parseTime(b.endTime, [b.day]) &&
          parseTime(b.startTime, [b.day]) < parseTime(a.endTime, [a.day]);

        const scoots = groupedSections.map(
          () =>
            [] as {
              meetingIndex: number;
              day: string;
              scoot: number;
              backscoot: boolean;
            }[],
        );

        // give each occurrence the minimum scoot value that isn't occupied by an overlapping occurrence
        occurrences.forEach((occurrence, index) => {
          const occupied = new Set<number>();
          for (let i = 0; i < index; i++) {
            const previous = occurrences[i];
            if (overlaps(previous, occurrence)) occupied.add(previous.scoot);
          }
          while (occupied.has(occurrence.scoot)) occurrence.scoot++;
        });

        // add backscoots to necessary occurrences

        // A backscoot is added to an occurrence X if X has
        // an overlapping occurrence Y that is scooted more
        // than itself and either:
        // 1. Y is fully contained within X, or
        // 2. Y starts before X
        occurrences.forEach((occurrence) => {
          const start = parseTime(occurrence.startTime, [occurrence.day]);
          const end = parseTime(occurrence.endTime, [occurrence.day]);
          const backscoot = occurrences.some((other) => {
            if (other.scoot <= occurrence.scoot || !overlaps(occurrence, other))
              return false;
            const otherStart = parseTime(other.startTime, [other.day]);
            const otherEnd = parseTime(other.endTime, [other.day]);
            return (
              (start <= otherStart && otherEnd <= end) || otherStart < start
            );
          });
          scoots[occurrence.groupIndex].push({
            meetingIndex: occurrence.meetingIndex,
            day: occurrence.day,
            scoot: occurrence.scoot,
            backscoot,
          });
        });

        return groupedSections.flatMap((sectionGroup, index) => {
          const firstItem = sectionGroup.selected || sectionGroup.sections[0];

          const courseKey =
            (firstItem.course_details && firstItem.course_details[0]
              ? firstItem.course_details[0].subject_prefix +
                ' ' +
                firstItem.course_details[0].course_number
              : '') +
            (firstItem.professor_details && firstItem.professor_details[0]
              ? ' ' +
                firstItem.professor_details
                  .map((p) => p.first_name + ' ' + p.last_name)
                  .join(' ')
              : '');

          if (
            sectionGroup.sections.length + (sectionGroup.selected ? 1 : 0) >
            1
          ) {
            // need a preview section group
            return (
              <PreviewSectionGroup
                key={`preview-group-${courseKey}-${index}`}
                sectionGroup={sectionGroup.sections}
                plannerColorMap={plannerColorMap}
                showConflictMessage={showConflictMessage}
                index={index}
                scoots={scoots[index]}
                selected={sectionGroup.selected}
              />
            );
          } else {
            // single preview section
            const section = sectionGroup.selected ?? sectionGroup.sections[0];
            const previewCourseWithSection = {
              prefix:
                section.course_details && section.course_details[0]
                  ? section.course_details[0].subject_prefix
                  : null,
              number:
                section.course_details && section.course_details[0]
                  ? section.course_details[0].course_number
                  : null,
              profFirst:
                section.professor_details && section.professor_details[0]
                  ? section.professor_details[0].first_name
                  : null,
              profLast:
                section.professor_details && section.professor_details[0]
                  ? section.professor_details[0].last_name
                  : null,
              sectionNumber: section.section_number,
            } as SearchQuery;
            const courseKey = searchQueryLabel(
              convertToCourseOnly(previewCourseWithSection),
            );
            const color = plannerColorMap[courseKey];

            return (
              <PlannerSection
                key={`preview-single-${searchQueryLabel(removeSection(previewCourseWithSection))}-${section?._id}-${index}`}
                sectionNumber={section.section_number}
                course={previewCourseWithSection}
                color={color}
                isPreview={!sectionGroup.selected}
                canExpand={false}
                scoots={scoots[index]}
                onSectionClick={() => {
                  setPlannerSection(
                    section,
                    selectedSections,
                    selectedSections.some(
                      (s) =>
                        s.section_number.toLowerCase() ===
                          section.section_number.toLowerCase() &&
                        s.course_details?.[0].subject_prefix ===
                          section.course_details?.[0].subject_prefix &&
                        s.course_details?.[0].course_number ===
                          section.course_details?.[0].course_number,
                    ),
                    showConflictMessage,
                  );
                }}
              />
            );
          }
        });
      })()}
    </div>
  );
}
