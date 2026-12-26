
import re


def extract_structured_answer(query: str, context: str):

    query = query.lower()

    # 1. Identify the requested category
    categories = {

        "resume_features": [
            "what features are implemented in the resume analyzer",
            "features of the resume analyzer",
            "resume analyzer features"
        ],

        "resume_analyzer": [
            "which technologies are used in the resume analyzer",
            "what technologies are used in the resume analyzer",
            "technologies used in the resume analyzer"
        ],

        "soft_skills": [
            "soft skills",
            "what are the soft skills"
        ],

        "programming_languages": [
            "programming languages",
            "which languages",
            "what languages"
        ],

        "frontend": [
            "frontend",
            "front-end",
            "frontend technologies"
        ],

        "databases": [
            "database",
            "databases"
        ]
    }

    selected_category = None

    for category, keywords in categories.items():

        if any(keyword in query for keyword in keywords):

            selected_category = category
            break

    if selected_category is None:
        return None

    # 2. Resume Analyzer feature extraction
    if selected_category == "resume_features":

        features = [
            "resume and job description comparison",
            "matching skills",
            "missing skills",
            "match score",
            "recommendations"
        ]

        found_features = []

        for feature in features:

            if feature.lower() in context.lower():

                found_features.append(feature)

        if found_features:

            return ", ".join(found_features)

        return None

    # 3. Resume Analyzer technology extraction
    if selected_category == "resume_analyzer":

        technologies = []

        if re.search(
            r"backend using Python and FastAPI",
            context,
            re.IGNORECASE
        ):

            technologies.extend([
                "Python",
                "FastAPI"
            ])

        model_match = re.search(
            r"Integrated\s+(Llama\s*3\.2\s*3B)\s+through\s+(Ollama)",
            context,
            re.IGNORECASE
        )

        if model_match:

            technologies.extend([
                model_match.group(1),
                model_match.group(2)
            ])

        if technologies:

            return ", ".join(dict.fromkeys(technologies))

        return None

    # 4. Soft skills extraction
    if selected_category == "soft_skills":

        match = re.search(
            r"SOFT SKILLS\s*\n\s*([^\n]+)",
            context,
            re.IGNORECASE
        )

        if match:

            return match.group(1).strip()

        return None

    # 5. Existing structured extraction
    labels = {

        "programming_languages": r"Programming Languages?",
        "frontend": r"Frontend",
        "databases": r"Database"

    }

    pattern = (
        rf"(?:•\s*)?{labels[selected_category]}"
        rf"\s*:\s*([^\n]+)"
    )

    match = re.search(
        pattern,
        context,
        re.IGNORECASE
    )

    if match:

        return match.group(1).strip()

    return None
