from app.retrieval.refs import citation_targets, section_path, select_section_ids


def test_section_path_keeps_the_number_and_nested_markers() -> None:
    assert (
        section_path("2. Salary Cap Exceptions / (f)(1)(i) Room Mid-Level") == "2(f)(1)(i)"
    )
    assert section_path("1(lll) Salary") == "1(lll)"
    assert section_path("3. Compensation") == "3"
    assert section_path("6 Games Played Requirement for Certain League Honors") == "6"
    assert section_path("Exhibit A / 3. Compensation") is None
    assert section_path("Preamble") is None


def test_select_section_ids_prefers_an_exact_match_over_children() -> None:
    rows = [
        ("parent", "2. Salary Cap Exceptions"),
        ("child", "2. Salary Cap Exceptions / (f) Room"),
        ("other", "3. Team Salary"),
    ]
    assert select_section_ids(rows, "2") == ["parent"]
    assert select_section_ids(rows, "2(f)") == ["child"]
    assert select_section_ids(rows, "9") == []


def test_select_section_ids_falls_back_to_children_when_the_parent_is_missing() -> None:
    rows = [
        ("child-a", "2. Salary Cap Exceptions / (f) Room"),
        ("child-b", "2. Salary Cap Exceptions / (g) Disabled Player"),
    ]
    assert select_section_ids(rows, "2") == ["child-a", "child-b"]


def test_citation_targets_keep_named_article_and_section_pairs() -> None:
    text = "See Section 6(d) of this Article and Article VII, Section 2(e)(1)."
    assert citation_targets(text, 7, "2. Uniform Player Contract.") == [
        (7, "6(d)"),
        (7, "2(e)(1)"),
    ]
    assert citation_targets("Article XXXIX ends the term.", 1, "1. Definitions") == []
