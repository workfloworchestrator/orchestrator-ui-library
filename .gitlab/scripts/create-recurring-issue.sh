#!/bin/sh
# Creates a recurring reminder issue in this GitLab project. It creates nothing when the
# previous issue with the same label is still open, so a rerun of the pipeline does not create
# a duplicate. How often it runs is set by the pipeline schedule.
#
# Runs in a scheduled pipeline, see the "create package update issue" job in .gitlab-ci.yml.
# Needs curl and jq.
#
# Environment variables:
#   RECURRING_ISSUE_TOKEN          project access token with the api scope
#   RECURRING_ISSUE_LABEL          label that identifies the reminder, e.g. recurring::package-updates
#   RECURRING_ISSUE_EXTRA_LABELS   optional, comma separated labels that are also added to the new
#                                  issue but are not used to find the previous one, e.g. FE-board
#   RECURRING_ISSUE_TITLE          issue title, the creation date is appended
#   RECURRING_ISSUE_TEMPLATE       markdown file with the issue description
#   CI_API_V4_URL, CI_PROJECT_ID   set by GitLab CI
set -eu

ISSUES_URL="$CI_API_V4_URL/projects/$CI_PROJECT_ID/issues"

get_labelled_issues() {
  curl --silent --show-error --fail --get \
    --header "PRIVATE-TOKEN: $RECURRING_ISSUE_TOKEN" \
    --data-urlencode "labels=$RECURRING_ISSUE_LABEL" \
    "$@" \
    "$ISSUES_URL"
}

OPEN_ISSUES=$(get_labelled_issues --data-urlencode "state=opened")
if [ "$(echo "$OPEN_ISSUES" | jq length)" -gt 0 ]; then
  echo "Not creating an issue: $(echo "$OPEN_ISSUES" | jq --raw-output '.[0].web_url') is still open."
  exit 0
fi

CREATED_ISSUE=$(curl --silent --show-error --fail \
  --header "PRIVATE-TOKEN: $RECURRING_ISSUE_TOKEN" \
  --data-urlencode "title=$RECURRING_ISSUE_TITLE $(date +%Y-%m-%d)" \
  --data-urlencode "labels=$RECURRING_ISSUE_LABEL${RECURRING_ISSUE_EXTRA_LABELS:+,$RECURRING_ISSUE_EXTRA_LABELS}" \
  --data-urlencode "description@$RECURRING_ISSUE_TEMPLATE" \
  "$ISSUES_URL")
echo "Created $(echo "$CREATED_ISSUE" | jq --raw-output '.web_url')"
