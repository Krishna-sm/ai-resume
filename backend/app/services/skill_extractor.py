import re
from typing import List, Dict, Set, Tuple

# Comprehensive canonical skills taxonomy with category classification
SKILL_TAXONOMY = {
    # Frontend
    "React": {"category": "Frontend", "aliases": ["react", "react.js", "reactjs"]},
    "TypeScript": {"category": "Frontend", "aliases": ["typescript", "ts"]},
    "JavaScript": {"category": "Frontend", "aliases": ["javascript", "js", "es6", "ecmascript"]},
    "Next.js": {"category": "Frontend", "aliases": ["next.js", "nextjs", "next"]},
    "Vue.js": {"category": "Frontend", "aliases": ["vue", "vue.js", "vuejs"]},
    "Angular": {"category": "Frontend", "aliases": ["angular", "angularjs", "angular 2+"]},
    "HTML5": {"category": "Frontend", "aliases": ["html", "html5"]},
    "CSS3": {"category": "Frontend", "aliases": ["css", "css3"]},
    "Tailwind CSS": {"category": "Frontend", "aliases": ["tailwind", "tailwindcss", "tailwind css"]},
    "Redux": {"category": "Frontend", "aliases": ["redux", "redux toolkit", "rtk"]},

    # Backend
    "Python": {"category": "Backend", "aliases": ["python", "python3", "py"]},
    "FastAPI": {"category": "Backend", "aliases": ["fastapi", "fast api"]},
    "Django": {"category": "Backend", "aliases": ["django", "django rest framework", "drf"]},
    "Flask": {"category": "Backend", "aliases": ["flask"]},
    "Node.js": {"category": "Backend", "aliases": ["node", "node.js", "nodejs"]},
    "Express.js": {"category": "Backend", "aliases": ["express", "express.js", "expressjs"]},
    "Java": {"category": "Backend", "aliases": ["java", "core java", "j2ee"]},
    "Spring Boot": {"category": "Backend", "aliases": ["spring boot", "springboot", "spring framework", "spring"]},
    "C#": {"category": "Backend", "aliases": ["c#", "csharp", ".net", "dotnet", ".net core"]},
    "Go": {"category": "Backend", "aliases": ["go", "golang"]},
    "Rust": {"category": "Backend", "aliases": ["rust"]},
    "PHP": {"category": "Backend", "aliases": ["php", "laravel"]},
    "REST API": {"category": "Backend", "aliases": ["rest", "restful api", "rest api", "rest apis"]},
    "GraphQL": {"category": "Backend", "aliases": ["graphql"]},

    # Database
    "PostgreSQL": {"category": "Database", "aliases": ["postgres", "postgresql", "psql"]},
    "MongoDB": {"category": "Database", "aliases": ["mongo", "mongodb"]},
    "MySQL": {"category": "Database", "aliases": ["mysql"]},
    "Redis": {"category": "Database", "aliases": ["redis"]},
    "SQLite": {"category": "Database", "aliases": ["sqlite", "sqlite3"]},
    "Elasticsearch": {"category": "Database", "aliases": ["elasticsearch", "elastic search"]},
    "SQL": {"category": "Database", "aliases": ["sql", "rdbms", "relational database"]},

    # DevOps & Cloud
    "Docker": {"category": "DevOps", "aliases": ["docker", "containerization", "containers"]},
    "Kubernetes": {"category": "DevOps", "aliases": ["kubernetes", "k8s"]},
    "AWS": {"category": "Cloud", "aliases": ["aws", "amazon web services", "ec2", "s3", "lambda"]},
    "Azure": {"category": "Cloud", "aliases": ["azure", "microsoft azure"]},
    "Google Cloud": {"category": "Cloud", "aliases": ["gcp", "google cloud", "google cloud platform"]},
    "CI/CD": {"category": "DevOps", "aliases": ["ci/cd", "ci cd", "continuous integration", "github actions", "gitlab ci", "jenkins"]},
    "Git": {"category": "Tools", "aliases": ["git", "github", "gitlab", "version control"]},
    "Linux": {"category": "DevOps", "aliases": ["linux", "ubuntu", "bash", "shell scripting"]},
    "Terraform": {"category": "DevOps", "aliases": ["terraform"]},

    # AI / ML & Data Science
    "Machine Learning": {"category": "AI/ML", "aliases": ["machine learning", "ml"]},
    "Deep Learning": {"category": "AI/ML", "aliases": ["deep learning", "neural networks"]},
    "Natural Language Processing": {"category": "AI/ML", "aliases": ["nlp", "natural language processing", "text mining"]},
    "Scikit-Learn": {"category": "AI/ML", "aliases": ["scikit-learn", "scikit learn", "sklearn"]},
    "PyTorch": {"category": "AI/ML", "aliases": ["pytorch", "torch"]},
    "TensorFlow": {"category": "AI/ML", "aliases": ["tensorflow", "tf", "keras"]},
    "Pandas": {"category": "Data Science", "aliases": ["pandas"]},
    "NumPy": {"category": "Data Science", "aliases": ["numpy"]},

    # Soft Skills & Engineering Practices
    "Agile/Scrum": {"category": "Methodology", "aliases": ["agile", "scrum", "kanban"]},
    "Microservices": {"category": "Architecture", "aliases": ["microservices", "microservice architecture"]},
    "Unit Testing": {"category": "Testing", "aliases": ["unit testing", "pytest", "jest", "tdd", "test driven development"]}
}

class SkillExtractor:
    def __init__(self, taxonomy: Dict[str, Dict] = SKILL_TAXONOMY):
        self.taxonomy = taxonomy
        # Build inverted alias lookup map
        self.alias_map: Dict[str, str] = {}
        for canonical, data in self.taxonomy.items():
            self.alias_map[canonical.lower()] = canonical
            for alias in data.get("aliases", []):
                self.alias_map[alias.lower()] = canonical

    def normalize_skill(self, skill_name: str) -> str:
        """Converts any skill name / alias to its canonical standard."""
        cleaned = skill_name.strip().lower()
        return self.alias_map.get(cleaned, skill_name.strip())

    def get_skill_category(self, canonical_skill: str) -> str:
        """Returns category (Frontend, Backend, etc.) for a skill."""
        if canonical_skill in self.taxonomy:
            return self.taxonomy[canonical_skill].get("category", "General")
        return "General"

    def extract_skills(self, text: str) -> List[str]:
        """
        Extracts and normalizes unique skills present in text using boundary-safe matching.
        """
        if not text:
            return []

        lower_text = " " + text.lower() + " "
        found_skills: Set[str] = set()

        # Sort aliases by length descending so multi-word aliases match before sub-words
        sorted_aliases = sorted(self.alias_map.keys(), key=lambda k: len(k), reverse=True)

        for alias in sorted_aliases:
            # Word boundary check
            # For special chars like c# or .net, use custom regex
            escaped = re.escape(alias)
            pattern = rf"(?:^|[\s,;:\(\)\[\]\/\-])({escaped})(?:$|[\s,;:\(\)\[\]\/\-\.\?])"
            
            if re.search(pattern, lower_text):
                canonical = self.alias_map[alias]
                found_skills.add(canonical)

        return sorted(list(found_skills))

skill_extractor = SkillExtractor()
