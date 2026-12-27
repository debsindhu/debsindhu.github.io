 # CHANGELOG

This file lists all non-trivial changes to Beautiful Jekyll.

I often make small changes to documentation, to the demo site, or to the general look-and-feel. These changes will not be listed here. Any other minor changes will also not be listed here.

**2018-06-08** Add support for Facebook comments (#350) (thanks @npes87184)

**2018-02-22** Automatically generate sitemap (#323) (thanks @JosemyDuarte)

**2018-01-18** Add clickable tags to each post and a tags index page, works for GitHub sites (#307) (thanks @OCram85)

**2018-01-14** Redo Dockerfile (#302) (thanks @jennydaman)

**2018-01-06** More color personalization options (#297 and #299) (thanks @jennydaman)

**2018-01-05** Abstract the social networks logic (thanks @OCram85)

**2018-01-03** Avatar image no longer causes a ghost click (thanks @alefi87)

**2017-10-16** Add GitHub buttons to posts (#265) (thanks @yonicd)

**2017-09-04** Ability to change colour/image of navbar/footer/body

**2017-08-17** Add support for notification, error, and warning boxes in markdown (#227) (thanks @OCram85)

**2017-08-12** Add social buttons for twitch, yelp, and steam (#234) (thanks @TheRealBenForce)

**2017-03-30** Make the footer contact links friendly for screen readers (thanks @eugenius1)

**2017-03-30** Started a CHANGELOG file (thanks @eugenius1)

**2017-01-28** Add Subresource Integrity (SRI) support (#164) (thanks @tony-ho)

**2017-01-09** Add Google Tag Manager Integration (#157) (thanks @csarigoz)

**2017-01-06** Add options to configure HTML document title (#154) (thanks @tony-ho)

**2016-12-25** Allow dynamic images on each blog post (#143) (thanks @bbritten)

**2016-12-15** Support `title-img` config param to have image in the navbar instead of text

**2016-12-08** Add support for phone numbers in footer; fix #136

**2016-12-06** Update gemfile (#134) (thanks @stephentuso)

**2016-10-09** Add Docker deployment (#114) (thanks @mangar)

**2016-08-06** Add social share buttons for posts (thanks @rtlee9)

**2016-07-29** Add CSS styling to code chunks

**2016-07-27** Add clickable tags that lead to a tag page (doesn't work for GitHub hosted sites) (thanks @epwalsh)

**2016-07-21** Add support for twitter cards (sharing on Twitter will be better); fixes #70

**2016-03-18** Support full-width images in page headers; fixes #37

**2016-03-18** Support menus in navigation bar

**2016-02-07** Avatar is now conditional (thanks @hristoyankov)

**2016-02-02** Migrate (forced to...) to jekyll 3

**2016-01-22** Make sure not to include JQuery twice, fixes #29

**2015-11-19** Support external links in navigation bar; fixes #3

... Many small changes because the site was in its infancy

**2015-03-12** Beautiful Jekyll version 0.0000001 is released!

## V18
- Add six evolving research platform profiles, research vision and impact content.
- Add site search, light/dark mode, curated papers and research-theme trend controls.
- Extend funding filters while preserving the V17 data and site configuration.

## V19
- Retain four research platforms: MolGenix, LipidLure, CVAE and CAHS.
- Remove the SpecSims and Source Inversion platform cards from the homepage and platforms page; retain research projects and publication records.
- Expand MolGenix and CVAE publication selections using the existing JSON, group same-title records, and remove ProtTrans from CAHS.

## V20
- Add real scientific application examples to CVAE, emphasizing Gaucher disease, protein folding, enzyme dynamics and viral protein flexibility.
- Add the accepted IEEE Big Data 2026 MOLGENIX proceedings paper, separately from JSON-derived citation metrics pending inclusion in the publication JSON.
- Add a live most-cited published-papers section above the existing curated highlights, deduplicated by normalized title, ranked by the loaded JSON, excluding preprints and other non-paper record types.

## V21
- Reword CVAE’s publication subgroup as implementation across diverse biological systems, emphasizing scientific applications rather than collaborator names. Retain all original publication links and author-based selection rules.

## V22
- Merge citation-ranked papers with curated papers in one Selected advances across research themes grid. Rank selection dynamically from publication JSON, but do not show citation counts or a separate most-cited heading in the highlights.
- Remove paper totals and duplicate-record count labels from platform publication lists, keeping all titles and types.

## V23
- Correct institutional links and add CEA Paris-Saclay, LLB, and the historical UPMC link via Sorbonne University.
- Add the 2026 Service Award and 2025 Peer Reviewer Award using the provided year and award wording.
- Remove the internal VA project name while retaining the research focus.
- Refresh homepage research introduction and add four linked examples of how microscopic insights inform practical research challenges.

## V24
- Merge the homepage motivation and real-world challenges into one compact, illustrated scientific narrative that concludes with the team's research approach.
- Retain all four research example links; keep publication data and the rest of the site unchanged.

## V25
- Strengthen the narrative connecting macroscopic challenges, microscopic mechanisms, and the team's actual simulation, experiment and AI work.
- Showcase three representative research examples with concrete methods and intended practical relevance, while retaining the full research portfolio elsewhere.

## V26
- Integrate the Observe–Learn–Model–Design scientific approach into the homepage, using the same stage order and illustrations as the research overview.
- Group representative applications into disease mechanisms (Gaucher/KRAS), antibiotic resistance and enzyme engineering, MolGenix/LipidLure and soft matter/materials.
- Link the case studies to source publications or research sections and remove the now-redundant separate homepage philosophy block.

## V27
- Highlight both beta-lactamase research papers first in Selected advances across research themes, without duplicating automatically selected highly cited work.
- Replace the collaboration list with an institution-grouped responsive researcher directory; add eleven requested colleagues and remove Xiang-Qiang Chu.
- Link researcher profiles, retaining a published scientific biography for José Teixeira. Publication JSON and existing analytics configuration are unchanged.

## V28
- Replace Miguel A. Fuentes-Cabrera with Jens Glaser (ORNL) in the research collaborator directory and search index. Link to the official ORNL staff profile.

## V29
- Refine homepage, add professional profile, leadership, expertise, mentoring philosophy and career evolution; no CV or résumé download options.
- Clarify project bottlenecks, intended outcomes, roles and platform workflows/statuses.
- Add publication type breakdown and optional grouping by matching normalized title. Keep all records and citation values; audit duplicates offline without deleting or summing them.
- Preserve existing analytics configuration; GA4 remains unconfigured until a valid user-owned measurement ID is supplied.
- Add responsive styles, visible keyboard focus and reduced-motion support.

## V30
- Replace legacy figure-caption wording with scientific descriptions, retaining figure content and credit where applicable.
- Standardize monetary awards to two decimal places in millions; preserve sub-$0.01 M awards using scientific notation and retain listed precision for rounded amounts in tooltips. Computing allocations unchanged.

## V31
- Link VA healthcare research, mentorship and professional/editorial activities from the healthcare AI and mentorship leadership card.

## V32
- Replace the homepage motivation with a concise inquiry-led narrative connecting protein motions, antibiotic resistance, molecular engineering, and polymer and ion interactions to practical opportunities.
- Integrate the new closing statement with the established illustrated Observe–Learn–Model–Design workflow. All other site content and configuration remain unchanged.

## V33
- Add concise professional identity and connecting statement to the home hero without altering V32's research motivation.
- Reframe the scientific journey around intellectual evolution from curiosity and physics through experimental discovery, soft matter, biophysics, AI-enabled design, and scientific leadership. Link the six professional phases from the profile.
- Update search entries and maintenance instructions; exclude tests and legacy PowerPoint presentation from Jekyll deployment; add offline generated-site link audit.
- Preserve citation JSON, existing analytics configuration, canonical domain, all legacy image URLs, funding and remaining pages.

## V34
- Nest Research Leadership & Impact and Scientific Expertise as subordinate links beneath Professional Profile in the About menu. Retain their original anchors and page content.
- Present community volunteer activities as concise cards, explicitly recognizing involvement with the Oak Ridge High School Math Thesis Program.
- Update the local search index while preserving the existing domain, analytics, publication JSON and remaining content.

## v2.0 — Consolidated release
- Replace the publication-journal collage and generic peer-review image on Professional & Editorial Service with two distinct scientific-style conceptual illustrations of interdisciplinary editorial stewardship and scientific review. The illustrations do not imply reviewing any particular journal or present actual research data.
- Retain earlier journal artwork where relevant to publications and honors; retain all existing editorial, reviewing and scientific society links.
- Establish v2.0 as the release label for deployment; prior numbered development versions remain in the history.
