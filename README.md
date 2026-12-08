# n8n-nodes-mented

This is an n8n community node. It lets you use [Mented](https://trymented.com)'s free AI readiness check in your n8n workflows.

Mented checks a website the way AI assistants and their crawlers read it (ChatGPT, Claude, Perplexity, Gemini, Google AI Overviews), gives it a score out of 100, and lists every fix to make, most important first: robots.txt rules for AI crawlers, sitemap, llms.txt, Markdown versions of pages, structured data, bot walls and more. The check is free, read-only, and needs no account or API key.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

[Installation](#installation)  
[Operations](#operations)  
[Credentials](#credentials)  
[Compatibility](#compatibility)  
[Usage](#usage)  
[Privacy and limits](#privacy-and-limits)  
[Resources](#resources)  
[Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation, and install `n8n-nodes-mented`.

## Operations

**Check Website**: checks one website and returns:

| Field | What it is |
|---|---|
| `domain` | The website that was checked |
| `score` | 0 to 100, or `null` when the site turned the check away |
| `grade`, `verdict` | The score as a grade and in plain words |
| `blocked` | `true` when a firewall or bot wall turned automated visitors away. Fix this first: AI crawlers are turned away too |
| `fixes` | Every fix, most important first, each with `title`, `status`, `impact` (high, medium, low), `found`, `why` and `fix` |
| `passed` | The checks the site passes |
| `instructions` | Every fix as step-by-step Markdown for a coding agent (on by default; to leave it out, add **Options > Include Fix Instructions** and turn it off) |
| `reportUrl` | The full report on trymented.com |
| `summary` | The result as a short Markdown summary |
| `checkedAt` | When the check ran |

### Options

Optional settings sit in the node's **Options** collection (click **Add option**):

- **Include Fix Instructions** (`includeInstructions`, on by default): whether the output has the `instructions` field.

The node can also be used as a tool by n8n's AI Agent node.

## Credentials

None. The check is public and needs no account or API key.

## Compatibility

Built with the [n8n-node CLI](https://docs.n8n.io/integrations/creating-nodes/build/n8n-node/).

## Usage

Some ideas:

- **Check a list of sites**: read website addresses from Google Sheets or Airtable, run **Check Website** on each, and write back `score`, `blocked` and the first fix.
- **Audit client sites every month**: a Schedule Trigger, then **Check Website**, then an email or Slack message when a score drops or `blocked` turns `true`.
- **Hand the fixes to a developer**: send `instructions` to a ticket in Jira, Linear or Asana, or to a coding agent.

A new site takes about 20 seconds. A site checked in the last 30 minutes answers at once.

## Privacy and limits

Only the address you enter is sent to Mented, which then reads that site's public pages and files. Each IP address can start 30 new checks an hour. See the [privacy policy](https://trymented.com/privacy).

Mented makes this node. Results link to the full report on trymented.com, and the fix instructions it suggests for files such as `robots.txt` or `llms.txt` include an `Added with Mented` comment, which you can delete.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Mented AI readiness check](https://trymented.com/agent-ready)
- [The same check as an MCP server](https://trymented.com/docs/apps/mcp)

## Version history

- **0.1.3**: README documents the Options collection; no change to the node.
- **0.1.2**: **Include Fix Instructions** moved from the top level of the form into an **Options** collection, as n8n asks for optional parameters. It stays on by default.
- **0.1.1**: published through npm Trusted Publishing; no change to the node.
- **0.1.0**: first release, with the **Check Website** operation.
