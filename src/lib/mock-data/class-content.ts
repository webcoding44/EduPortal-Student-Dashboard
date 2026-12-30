import type { ClassContent } from "./types";

export const classContent: ClassContent[] = [
  {
    classId: "class-data-structures-sem3",
    description:
      "Explore efficient ways to organize data and build the algorithms that power reliable software.",
    status: "active",
    progress: 68,
    enrolledStudents: 38,
    materials: [
      {
        id: "material-ds-graphs-slides",
        title: "Graph Traversal — Lecture Slides",
        kind: "Slides",
        description: "BFS, DFS, and common graph representations.",
        updatedAt: "2026-12-28",
      },
      {
        id: "material-ds-trees-reading",
        title: "Balanced Trees Reading",
        kind: "Reading",
        description: "A guided review of AVL and red-black trees.",
        updatedAt: "2026-12-22",
      },
      {
        id: "material-ds-graph-worksheet",
        title: "Graph Algorithms Practice Set",
        kind: "Worksheet",
        description: "Practice problems for the next lab session.",
        updatedAt: "2026-12-20",
      },
    ],
    announcements: [
      {
        id: "class-announcement-ds-graph-lab",
        classId: "class-data-structures-sem3",
        teacherId: "teacher-neha-verma",
        title: "Graph lab preparation",
        body: "Please review the traversal slides before Friday's guided lab.",
        publishedAt: "2026-12-29T08:30:00Z",
      },
    ],
  },
  {
    classId: "class-web-development-sem3",
    description:
      "Design and build responsive web experiences with modern frontend tools and accessible patterns.",
    status: "active",
    progress: 74,
    enrolledStudents: 42,
    materials: [
      {
        id: "material-web-layout-slides",
        title: "Responsive Layout Patterns",
        kind: "Slides",
        description: "A practical guide to flexible page composition.",
        updatedAt: "2026-12-27",
      },
      {
        id: "material-web-accessibility-reading",
        title: "Accessibility Checklist",
        kind: "Reading",
        description: "Semantic structure, keyboard access, and contrast.",
        updatedAt: "2026-12-21",
      },
      {
        id: "material-web-grid-video",
        title: "CSS Grid Workshop",
        kind: "Video",
        description: "A recorded walkthrough of common grid layouts.",
        updatedAt: "2026-12-18",
      },
    ],
    announcements: [
      {
        id: "class-announcement-web-portfolio",
        classId: "class-web-development-sem3",
        teacherId: "teacher-rohit-mehta",
        title: "Portfolio review groups",
        body: "Review groups will be posted before the next studio session.",
        publishedAt: "2026-12-28T10:00:00Z",
      },
    ],
  },
  {
    classId: "class-database-systems-sem3",
    description:
      "Learn how relational databases are modeled, queried, optimized, and maintained in production.",
    status: "active",
    progress: 61,
    enrolledStudents: 36,
    materials: [
      {
        id: "material-db-normalization-slides",
        title: "Normalization and Schema Design",
        kind: "Slides",
        description: "Functional dependencies through third normal form.",
        updatedAt: "2026-12-26",
      },
      {
        id: "material-db-indexing-reading",
        title: "Indexing Case Study",
        kind: "Reading",
        description: "Compare query plans with and without indexes.",
        updatedAt: "2026-12-19",
      },
      {
        id: "material-db-query-worksheet",
        title: "SQL Query Practice",
        kind: "Worksheet",
        description: "Joins, grouping, and query optimization exercises.",
        updatedAt: "2026-12-15",
      },
    ],
    announcements: [
      {
        id: "class-announcement-db-indexing",
        classId: "class-database-systems-sem3",
        teacherId: "teacher-priya-nair",
        title: "Indexing workshop notes",
        body: "Workshop notes are ready to review before the database lab.",
        publishedAt: "2026-12-27T09:00:00Z",
      },
    ],
  },
  {
    classId: "class-mobile-app-development-sem3",
    description:
      "Create polished mobile applications while learning interface design, app architecture, and device APIs.",
    status: "active",
    progress: 56,
    enrolledStudents: 32,
    materials: [
      {
        id: "material-mobile-compose-slides",
        title: "Mobile UI Components",
        kind: "Slides",
        description: "Reusable layouts and interaction patterns for app screens.",
        updatedAt: "2026-12-25",
      },
      {
        id: "material-mobile-lifecycle-reading",
        title: "Activity Lifecycle Notes",
        kind: "Reading",
        description: "Lifecycle states and resilient state handling.",
        updatedAt: "2026-12-18",
      },
      {
        id: "material-mobile-prototype-video",
        title: "Prototype Review Recording",
        kind: "Video",
        description: "A walkthrough of the latest prototype feedback.",
        updatedAt: "2026-12-16",
      },
    ],
    announcements: [
      {
        id: "class-announcement-mobile-review",
        classId: "class-mobile-app-development-sem3",
        teacherId: "teacher-karan-shah",
        title: "Prototype feedback sessions",
        body: "Sign-up slots for one-to-one prototype feedback are available in class.",
        publishedAt: "2026-12-29T07:15:00Z",
      },
    ],
  },
  {
    classId: "class-programming-fundamentals-sem1",
    description:
      "Build a foundation in programming logic, problem solving, and writing clear, maintainable code.",
    status: "completed",
    progress: 100,
    enrolledStudents: 40,
    materials: [
      {
        id: "material-programming-basics-slides",
        title: "Programming Basics — Course Slides",
        kind: "Slides",
        description: "Variables, control flow, functions, and debugging.",
        updatedAt: "2025-12-12",
      },
      {
        id: "material-programming-practice",
        title: "Problem Solving Workbook",
        kind: "Worksheet",
        description: "Foundational exercises completed during the course.",
        updatedAt: "2025-12-10",
      },
    ],
    announcements: [
      {
        id: "class-announcement-programming-archive",
        classId: "class-programming-fundamentals-sem1",
        teacherId: "teacher-neha-verma",
        title: "Course archive",
        body: "The completed course materials remain available here for revision.",
        publishedAt: "2025-12-20T08:30:00Z",
      },
    ],
  },
];
