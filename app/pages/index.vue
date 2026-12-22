<template>
    <div class="w-full space-y-5 p-2 sm:p-4">
        <!-- Header & Search Toolbar -->
        <div class="space-y-4">
            <div class="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Employee Directory
                    </h1>
                    <p class="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                        Browse and search active team members
                    </p>
                </div>

                <div v-if="!loading && !error" class="flex items-center gap-2">
                    <span
                        class="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700 ring-1 ring-inset ring-primary-200/80 dark:bg-primary-950/60 dark:text-primary-300 dark:ring-primary-800/60 tabular-nums">
                        <UIcon name="i-lucide-users" class="size-3.5" />
                        <template v-if="hasActiveFilter">
                            {{ totalFilteredCount }} / {{ companyEmployees.length }}
                        </template>
                        <template v-else>
                            {{ companyEmployees.length }} active
                        </template>
                    </span>
                </div>
            </div>

            <!-- Search & Filter Panel -->
            <div
                class="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-3 shadow-xs dark:border-gray-800 dark:bg-gray-900/40 sm:p-4 space-y-3">
                <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <!-- Unified Search -->
                    <div class="relative flex-1 min-w-0">
                        <UInput
                            v-model="searchInputs.query"
                            placeholder="Search name, nickname, code, department, or phone..."
                            icon="i-lucide-search"
                            size="lg"
                            :ui="{ trailing: 'pe-1' }"
                            @update:model-value="debouncedSearch">
                            <template #trailing>
                                <UButton
                                    v-if="searchInputs.query"
                                    color="neutral"
                                    variant="ghost"
                                    size="xs"
                                    icon="i-lucide-x"
                                    aria-label="Clear search"
                                    @click="clearQuery" />
                            </template>
                        </UInput>
                    </div>

                    <div class="flex items-center gap-2.5">
                        <!-- Exact Age Filter -->
                        <div class="w-28 shrink-0">
                            <UInput
                                v-model.number="searchInputs.age"
                                type="number"
                                min="1"
                                max="120"
                                placeholder="Age"
                                icon="i-lucide-cake"
                                size="lg"
                                @update:model-value="debouncedSearch" />
                        </div>

                        <!-- Sort Select -->
                        <div class="w-40 shrink-0">
                            <USelect
                                v-model="sortBy"
                                :items="sortOptions"
                                value-key="value"
                                label-key="label"
                                icon="i-lucide-arrow-up-down"
                                size="lg"
                                class="w-full" />
                        </div>
                    </div>
                </div>

                <!-- Department Quick-Filter Pills -->
                <div
                    v-if="departmentStats.length > 0 || hasActiveFilter"
                    class="flex items-center justify-between gap-3 border-t border-gray-200/70 pt-2.5 dark:border-gray-800/80">
                    <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        <button
                            v-if="departmentStats.length > 0"
                            type="button"
                            :class="[
                                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all cursor-pointer',
                                selectedDepartment === ALL_DEPT
                                    ? 'bg-primary text-white shadow-xs'
                                    : 'bg-white text-gray-600 ring-1 ring-inset ring-gray-200 hover:bg-gray-100 hover:text-gray-900 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-gray-700/80 dark:hover:text-white',
                            ]"
                            @click="selectedDepartment = ALL_DEPT">
                            <span>All</span>
                            <span
                                :class="[
                                    'rounded-full px-1.5 py-px text-[10px] tabular-nums',
                                    selectedDepartment === ALL_DEPT
                                        ? 'bg-white/20 text-white'
                                        : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300',
                                ]">
                                {{ companyEmployees.length }}
                            </span>
                        </button>

                        <button
                            v-for="dept in departmentStats"
                            :key="dept.name"
                            type="button"
                            :class="[
                                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all cursor-pointer',
                                selectedDepartment === dept.name
                                    ? 'bg-primary text-white shadow-xs'
                                    : 'bg-white text-gray-600 ring-1 ring-inset ring-gray-200 hover:bg-gray-100 hover:text-gray-900 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-gray-700/80 dark:hover:text-white',
                            ]"
                            @click="toggleDepartment(dept.name)">
                            <span>{{ dept.name }}</span>
                            <span
                                :class="[
                                    'rounded-full px-1.5 py-px text-[10px] tabular-nums',
                                    selectedDepartment === dept.name
                                        ? 'bg-white/20 text-white'
                                        : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300',
                                ]">
                                {{ dept.count }}
                            </span>
                        </button>
                    </div>

                    <UButton
                        v-if="hasActiveFilter"
                        color="neutral"
                        variant="ghost"
                        size="xs"
                        icon="i-lucide-rotate-ccw"
                        class="shrink-0"
                        @click="resetFilters">
                        Reset
                    </UButton>
                </div>
            </div>
        </div>

        <!-- Loading Skeleton State -->
        <div v-if="loading" class="space-y-4">
            <div class="h-6 w-48 animate-pulse rounded-md bg-gray-200 dark:bg-gray-800" />
            <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <div
                    v-for="n in 12"
                    :key="n"
                    class="flex items-center gap-2.5 rounded-xl border border-gray-200/80 bg-white p-2.5 dark:border-gray-800 dark:bg-gray-900/60">
                    <div class="size-12 shrink-0 animate-pulse rounded-full bg-gray-200 dark:bg-gray-800" />
                    <div class="flex-1 space-y-1.5">
                        <div class="h-3.5 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                        <div class="h-2.5 w-1/2 animate-pulse rounded bg-gray-100 dark:bg-gray-800/70" />
                        <div class="h-2.5 w-2/3 animate-pulse rounded bg-gray-100 dark:bg-gray-800/70" />
                    </div>
                </div>
            </div>
        </div>

        <!-- Error State -->
        <div
            v-else-if="error"
            class="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            <div class="flex items-center gap-3">
                <UIcon name="i-lucide-alert-circle" class="size-5 shrink-0" />
                <span class="text-sm font-medium">{{ error }}</span>
            </div>
            <UButton color="error" variant="soft" size="xs" icon="i-lucide-rotate-ccw" @click="fetchEmployees">
                Retry
            </UButton>
        </div>

        <!-- Empty State -->
        <div
            v-else-if="groupedEmployees.length === 0"
            class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50/50 px-6 py-14 text-center dark:border-gray-700 dark:bg-gray-900/20">
            <div
                class="mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500">
                <UIcon name="i-lucide-user-x" class="size-6" />
            </div>
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ hasActiveFilter ? "No matching employees" : "No active employees found" }}
            </h3>
            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {{
                    hasActiveFilter
                        ? "Try adjusting your search keyword, department, or age filter."
                        : "Active employees will appear here once added."
                }}
            </p>
            <UButton
                v-if="hasActiveFilter"
                color="primary"
                variant="soft"
                size="sm"
                icon="i-lucide-rotate-ccw"
                class="mt-4"
                @click="resetFilters">
                Clear filters
            </UButton>
        </div>

        <!-- Employees Grouped by Company -->
        <div v-else class="space-y-6">
            <section v-for="group in groupedEmployees" :key="group.comCode" class="space-y-3">
                <div class="flex items-center justify-between border-b border-gray-200 pb-2 dark:border-gray-800">
                    <div class="flex items-center gap-2 min-w-0">
                        <UIcon name="i-lucide-building-2" class="size-4 shrink-0 text-primary" />
                        <h2 class="truncate text-base font-semibold text-gray-900 dark:text-white">
                            {{ group.comName }}
                        </h2>
                    </div>
                    <span class="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400 tabular-nums">
                        {{ group.employees.length }} {{ group.employees.length === 1 ? "employee" : "employees" }}
                    </span>
                </div>

                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    <component
                        :is="isClickable(emp) ? 'button' : 'div'"
                        v-for="emp in group.employees"
                        :key="`${emp.comCode}-${emp.empCode}`"
                        :type="isClickable(emp) ? 'button' : undefined"
                        :class="[
                            'group relative flex w-full items-center gap-2.5 rounded-xl border border-gray-200/90 bg-white p-2.5 text-left shadow-xs transition-all duration-200 dark:border-gray-800 dark:bg-gray-900/70',
                            isClickable(emp)
                                ? 'cursor-pointer hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 dark:hover:border-primary/50'
                                : '',
                        ]"
                        @click="onCardClick(emp)">
                        <!-- Avatar / Photo -->
                        <div class="relative size-12 shrink-0 overflow-hidden rounded-full ring-1 ring-gray-200/80 transition-all group-hover:ring-primary/40 dark:ring-gray-700/80">
                            <img
                                v-if="shouldShowPhoto(emp)"
                                loading="lazy"
                                :src="getPhotoUrl(emp.comCode, emp.empCode, true)"
                                :alt="getFullName(emp)"
                                class="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                                @error="markPhotoFailed(emp)" />
                            <div
                                v-else
                                :class="[
                                    'flex size-full items-center justify-center text-base font-bold tracking-tight select-none',
                                    getAvatarTone(emp.empCode),
                                ]">
                                {{ getInitials(emp) }}
                            </div>
                        </div>

                        <!-- Info -->
                        <div class="min-w-0 flex-1 space-y-0.5">
                            <div class="flex items-start justify-between gap-1.5">
                                <h3 class="truncate text-[13px] font-semibold leading-tight text-gray-900 dark:text-white">
                                    {{ getFullName(emp) }}
                                </h3>
                                <span
                                    class="shrink-0 font-mono text-[10px] font-medium text-gray-400 tabular-nums dark:text-gray-500">
                                    #{{ emp.empCode }}
                                </span>
                            </div>

                            <!-- Nickname & Department -->
                            <div class="flex items-center gap-1 text-[11px] min-w-0">
                                <span
                                    v-if="emp.nickName"
                                    class="truncate font-medium text-primary-600 dark:text-primary-400">
                                    “{{ emp.nickName }}”
                                </span>
                                <span
                                    v-if="emp.nickName && emp.department"
                                    class="shrink-0 text-gray-300 dark:text-gray-700">
                                    ·
                                </span>
                                <span
                                    v-if="emp.department"
                                    class="inline-flex min-w-0 items-center truncate rounded bg-gray-100 px-1.5 py-px text-[10px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                    {{ emp.department }}
                                </span>
                            </div>

                            <!-- Metadata Badges -->
                            <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-[10px] text-gray-500 dark:text-gray-400 tabular-nums">
                                <span
                                    v-if="emp.empType"
                                    :class="[
                                        'inline-flex items-center rounded px-1 py-px text-[10px] font-medium ring-1 ring-inset',
                                        getEmpTypeTone(emp.empType),
                                    ]">
                                    {{ emp.empType }}
                                </span>

                                <span v-if="emp.birthDate" class="inline-flex items-center gap-0.5" title="Age">
                                    <UIcon name="i-lucide-cake" class="size-2.5 text-gray-400" />
                                    {{ calculateAge(emp.birthDate) }}y
                                </span>

                                <span v-if="emp.beginDate" class="inline-flex items-center gap-0.5" title="Years of service">
                                    <UIcon name="i-lucide-briefcase" class="size-2.5 text-gray-400" />
                                    {{ formatTenure(emp.beginDate) }}
                                </span>

                                <span v-if="emp.extPhone" class="inline-flex items-center gap-0.5" title="Extension">
                                    <UIcon name="i-lucide-phone" class="size-2.5 text-gray-400" />
                                    {{ emp.extPhone }}
                                </span>
                            </div>
                        </div>
                    </component>
                </div>
            </section>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { ref, computed, reactive, onMounted, onBeforeUnmount } from "vue"
import { useRouter } from "vue-router"
import { getPhotoUrl, calculateAge } from "~~/shared/utils"

interface Employee {
    comCode: string
    comName?: string
    empCode: number
    prefix?: string | null
    name?: string | null
    surName?: string | null
    nickName?: string | null
    birthDate?: string | null
    beginDate?: string | null
    department?: string | null
    empType?: string | null
    phone?: string | null
    extPhone?: string | null
    endDate?: string | null
    hasPhoto?: boolean
}

type SortKey = "age-desc" | "age-asc" | "code-asc" | "name-asc" | "tenure-desc"

const ALL_DEPT = "__ALL__"

const AVATAR_TONES = [
    "bg-gradient-to-br from-sky-100 to-blue-200 text-blue-700 dark:from-sky-900/70 dark:to-blue-900/70 dark:text-sky-200",
    "bg-gradient-to-br from-emerald-100 to-teal-200 text-teal-700 dark:from-emerald-900/70 dark:to-teal-900/70 dark:text-emerald-200",
    "bg-gradient-to-br from-amber-100 to-orange-200 text-orange-700 dark:from-amber-900/70 dark:to-orange-900/70 dark:text-amber-200",
    "bg-gradient-to-br from-violet-100 to-purple-200 text-purple-700 dark:from-violet-900/70 dark:to-purple-900/70 dark:text-violet-200",
    "bg-gradient-to-br from-rose-100 to-pink-200 text-pink-700 dark:from-rose-900/70 dark:to-pink-900/70 dark:text-rose-200",
    "bg-gradient-to-br from-indigo-100 to-slate-200 text-indigo-700 dark:from-indigo-900/70 dark:to-slate-800 dark:text-indigo-200",
]

const sortOptions: { label: string; value: SortKey }[] = [
    { label: "Age (Oldest)", value: "age-desc" },
    { label: "Age (Youngest)", value: "age-asc" },
    { label: "Code (Asc)", value: "code-asc" },
    { label: "Name (A–Z)", value: "name-asc" },
    { label: "Tenure (Longest)", value: "tenure-desc" },
]

const { $waitFetch } = useNuxtApp()
const router = useRouter()
const { user } = useUserSession()
const loading = ref(true)
const error = ref<string | null>(null)
const allEmployees = ref<Employee[]>([])
const failedPhotos = ref<Set<string>>(new Set())

const selectedDepartment = ref<string>(ALL_DEPT)
const sortBy = ref<SortKey>("age-desc")

let searchTimeout: ReturnType<typeof setTimeout> | null = null

const searchInputs = reactive({
    query: "",
    age: null as number | null | "",
})

const filters = reactive({
    query: "",
    age: null as number | null,
})

const graphemeSegmenter =
    typeof Intl !== "undefined" && "Segmenter" in Intl
        ? new Intl.Segmenter("th", { granularity: "grapheme" })
        : null

function getFullName(emp: Employee): string {
    return [emp.prefix, emp.name, emp.surName].filter(Boolean).join(" ") || `#${emp.empCode}`
}

function getFirstGrapheme(value?: string | null): string {
    const trimmed = value?.trim()
    if (!trimmed) return ""
    if (graphemeSegmenter) {
        return graphemeSegmenter.segment(trimmed)[Symbol.iterator]().next().value?.segment ?? ""
    }
    return Array.from(trimmed)[0] ?? ""
}

function getInitials(emp: Employee): string {
    const first = getFirstGrapheme(emp.name) || getFirstGrapheme(emp.nickName)
    return first ? first.toUpperCase() : String(emp.empCode)
}

function getAvatarTone(empCode: number): string {
    return AVATAR_TONES[Math.abs(empCode) % AVATAR_TONES.length]!
}

function getEmpTypeTone(empType: string): string {
    switch (empType) {
        case "ประจำ":
            return "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800/60"
        case "ชั่วคราว":
            return "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60"
        case "ฝึกงาน":
            return "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-800/60"
        default:
            return "bg-gray-50 text-gray-600 ring-gray-200/80 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700"
    }
}

function formatTenure(beginDate?: string | null): string {
    const years = calculateAge(beginDate)
    return years < 1 ? "<1y" : `${years}y`
}

function photoKey(emp: Employee): string {
    return `${emp.comCode}-${emp.empCode}`
}

function shouldShowPhoto(emp: Employee): boolean {
    return Boolean(emp.hasPhoto) && !failedPhotos.value.has(photoKey(emp))
}

function markPhotoFailed(emp: Employee) {
    failedPhotos.value.add(photoKey(emp))
}

function isClickable(emp: Employee): boolean {
    return Boolean(user.value && emp.comCode === user.value.comCode)
}

// Fetch all active employees
async function fetchEmployees() {
    loading.value = true
    error.value = null
    failedPhotos.value = new Set()
    try {
        allEmployees.value = await $waitFetch("/api/employee/active")
    } catch (err: any) {
        error.value = err.statusMessage || "Failed to load employees"
    } finally {
        loading.value = false
    }
}

// Current session company employees
const companyEmployees = computed(() => {
    const sessionComCode = user.value?.comCode
    return sessionComCode
        ? allEmployees.value.filter((emp) => emp.comCode === sessionComCode)
        : allEmployees.value
})

// Department pill counts derived from company employees
const departmentStats = computed(() => {
    const counts = new Map<string, number>()
    for (const emp of companyEmployees.value) {
        const dept = emp.department?.trim()
        if (!dept) continue
        counts.set(dept, (counts.get(dept) ?? 0) + 1)
    }
    return Array.from(counts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name, "th"))
})

const hasActiveFilter = computed(() => {
    return (
        filters.query.trim().length > 0 ||
        filters.age !== null ||
        selectedDepartment.value !== ALL_DEPT
    )
})

function sortEmployees(list: Employee[]): Employee[] {
    return [...list].sort((a, b) => {
        switch (sortBy.value) {
            case "age-asc":
                return calculateAge(a.birthDate) - calculateAge(b.birthDate)
            case "code-asc":
                return a.empCode - b.empCode
            case "name-asc":
                return (a.name ?? "").localeCompare(b.name ?? "", "th")
            case "tenure-desc":
                return (a.beginDate ?? "9999").localeCompare(b.beginDate ?? "9999")
            case "age-desc":
            default:
                return calculateAge(b.birthDate) - calculateAge(a.birthDate)
        }
    })
}

// Filter and group employees
const groupedEmployees = computed(() => {
    const q = filters.query.trim().toLowerCase()
    const deptFilter = selectedDepartment.value === ALL_DEPT ? null : selectedDepartment.value

    const filtered = companyEmployees.value.filter((emp) => {
        if (deptFilter && (emp.department?.trim() ?? "") !== deptFilter) {
            return false
        }

        if (filters.age !== null && (!emp.birthDate || calculateAge(emp.birthDate) !== filters.age)) {
            return false
        }

        if (q) {
            const searchable = [
                emp.empCode,
                emp.prefix,
                emp.name,
                emp.surName,
                emp.nickName,
                emp.department,
                emp.empType,
                emp.phone,
                emp.extPhone,
            ]
                .filter((val) => val !== null && val !== undefined)
                .join(" ")
                .toLowerCase()

            return searchable.includes(q)
        }

        return true
    })

    const grouped = new Map<string, Employee[]>()
    for (const emp of filtered) {
        if (!grouped.has(emp.comCode)) {
            grouped.set(emp.comCode, [])
        }
        grouped.get(emp.comCode)!.push(emp)
    }

    return Array.from(grouped.entries())
        .map(([comCode, employees]) => ({
            comCode,
            comName: employees[0]?.comName || comCode,
            employees: sortEmployees(employees),
        }))
        .sort((a, b) => a.comCode.localeCompare(b.comCode))
})

const totalFilteredCount = computed(() =>
    groupedEmployees.value.reduce((sum, group) => sum + group.employees.length, 0),
)

function applySearch() {
    filters.query = searchInputs.query
    const parsedAge =
        searchInputs.age === "" || searchInputs.age === null || Number.isNaN(Number(searchInputs.age))
            ? null
            : Number(searchInputs.age)
    filters.age = parsedAge
}

function debouncedSearch() {
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(applySearch, 180)
}

function clearQuery() {
    searchInputs.query = ""
    if (searchTimeout) clearTimeout(searchTimeout)
    filters.query = ""
}

function toggleDepartment(name: string) {
    selectedDepartment.value = selectedDepartment.value === name ? ALL_DEPT : name
}

function resetFilters() {
    if (searchTimeout) clearTimeout(searchTimeout)
    searchInputs.query = ""
    searchInputs.age = null
    filters.query = ""
    filters.age = null
    selectedDepartment.value = ALL_DEPT
}

function onCardClick(emp: Employee) {
    if (isClickable(emp)) {
        router.push({ path: "/employee", query: { empCode: String(emp.empCode) } })
    }
}

onMounted(() => {
    fetchEmployees()
})

onBeforeUnmount(() => {
    if (searchTimeout) clearTimeout(searchTimeout)
})
</script>
