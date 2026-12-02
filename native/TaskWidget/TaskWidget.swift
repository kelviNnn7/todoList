import SwiftUI
import WidgetKit

private let appGroup = "group.com.todo.desktop"

struct WeeklyTaskSchedule: Codable {
    let mode: String
    let startsOn: String
    let weekdays: [Int]
}

struct SharedItem: Codable, Identifiable {
    let id: String
    let type: String
    let title: String
    let notes: String?
    let startAt: String?
    let dueAt: String?
    let completed: Bool
    let taskSchedule: WeeklyTaskSchedule?
    let completedDates: [String]?

    private static let fractionalDateFormatter: ISO8601DateFormatter = {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return formatter
    }()
    private static let standardDateFormatter = ISO8601DateFormatter()

    var date: Date? {
        guard let timestamp = type == "meeting" ? startAt : dueAt else { return nil }
        return Self.fractionalDateFormatter.date(from: timestamp) ?? Self.standardDateFormatter.date(from: timestamp)
    }

    func isActive(on date: Date, calendar: Calendar) -> Bool {
        guard type == "task", taskSchedule?.mode == "weekly", let schedule = taskSchedule else { return !completed }
        let formatter = DateFormatter()
        formatter.calendar = calendar
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd"
        let key = formatter.string(from: date)
        let systemWeekday = calendar.component(.weekday, from: date)
        let isoWeekday = systemWeekday == 1 ? 7 : systemWeekday - 1
        return key >= schedule.startsOn && schedule.weekdays.contains(isoWeekday) && !(completedDates ?? []).contains(key)
    }

    func isScheduled(on date: Date, calendar: Calendar) -> Bool {
        guard type == "task", taskSchedule?.mode == "weekly" else { return self.date.map { calendar.isDate($0, inSameDayAs: date) } ?? false }
        return isActive(on: date, calendar: calendar)
    }
}

struct SharedSnapshot: Codable {
    let opacity: Double
    let items: [SharedItem]

    static let empty = SharedSnapshot(opacity: 95, items: [])
}

struct WidgetEntry: TimelineEntry {
    let date: Date
    let opacity: Double
    let tasks: [SharedItem]
    let meetings: [SharedItem]
}

struct WidgetProvider: TimelineProvider {
    func placeholder(in context: Context) -> WidgetEntry {
        WidgetEntry(date: Date(), opacity: 95, tasks: [SharedItem(id: "sample", type: "task", title: "完成今日计划", notes: nil, startAt: nil, dueAt: nil, completed: false, taskSchedule: nil, completedDates: nil)], meetings: [])
    }

    func getSnapshot(in context: Context, completion: @escaping (WidgetEntry) -> Void) {
        completion(entry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<WidgetEntry>) -> Void) {
        let value = entry()
        completion(Timeline(entries: [value], policy: .after(Date().addingTimeInterval(60))))
    }

    private func entry() -> WidgetEntry {
        let snapshot = loadSnapshot()
        let calendar = Calendar.current
        let now = Date()
        let active = snapshot.items.filter { $0.isActive(on: now, calendar: calendar) && $0.isScheduled(on: now, calendar: calendar) }
        let tasks = active.filter { $0.type == "task" }
            .sorted { ($0.date ?? .distantFuture) < ($1.date ?? .distantFuture) }
        let meetings = active.filter { $0.type == "meeting" }
            .sorted { ($0.date ?? .distantFuture) < ($1.date ?? .distantFuture) }
        return WidgetEntry(date: now, opacity: snapshot.opacity, tasks: tasks, meetings: meetings)
    }

    private func loadSnapshot() -> SharedSnapshot {
        guard let directory = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup),
              let data = try? Data(contentsOf: directory.appendingPathComponent("todo-widget.json")),
              let snapshot = try? JSONDecoder().decode(SharedSnapshot.self, from: data) else { return .empty }
        return snapshot
    }
}

struct WidgetContentView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    let entry: WidgetEntry

    private var widgetSurface: some View { Rectangle().fill(.regularMaterial).opacity(reduceTransparency ? 1 : entry.opacity / 100) }

    private var content: some View {
        let small = family == .systemSmall
        let items = entry.meetings + entry.tasks
        let showMore = !small && items.count > 5
        let shown = items.prefix(small ? 3 : showMore ? 4 : 5)
        return VStack(alignment: .leading, spacing: 3) {
            HStack(spacing: 7) {
                Text(entry.date.formatted(.dateTime.day())).font(.system(size: small ? 28 : 34, design: .serif)).monospacedDigit()
                VStack(alignment: .leading, spacing: 2) {
                    Text(entry.date.formatted(.dateTime.month().weekday())).font(.system(size: 10, weight: .semibold))
                    if !items.isEmpty { Text("\(entry.meetings.count) 会议 · \(entry.tasks.count) 待办").font(.system(size: 9)).foregroundStyle(.secondary) }
                }
            }
            if items.isEmpty { Text("今天没有安排").font(.caption).foregroundStyle(.secondary) }
            ForEach(shown) { item in
                HStack(spacing: 5) {
                    Image(systemName: item.type == "meeting" ? "circle.fill" : "circle").font(.system(size: 8)).foregroundStyle(item.type == "meeting" ? Color.green : Color.secondary)
                    Text(item.title).lineLimit(1)
                    Spacer(minLength: 0)
                    if item.type == "meeting", let date = item.date { Text(date, style: .time).font(.system(size: small ? 9 : 10)).foregroundStyle(.secondary) }
                }.font(.system(size: small ? 11 : 12, weight: .medium))
            }
            if showMore { Text("还有 \(items.count - 4) 项").font(.system(size: 9)).foregroundStyle(.secondary) }
            Spacer(minLength: 0)
            Text("BLUNOTE · DESKTOP").font(.system(size: 9, weight: .medium)).tracking(0.7).foregroundStyle(.secondary)
        }
        .widgetURL(URL(string: "todo-widget://today"))
    }

    @ViewBuilder var body: some View {
        if #available(macOS 14.0, *) {
            content.containerBackground(for: .widget) { widgetSurface }
        } else {
            content.padding(14).background(widgetSurface)
        }
    }
}

@main
struct TaskWidget: Widget {
    let kind = "TaskWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: WidgetProvider()) { entry in WidgetContentView(entry: entry) }
            .configurationDisplayName("BluNote · 今天")
            .description("查看今天的任务和最近会议。")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
