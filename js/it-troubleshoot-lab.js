/* ==========================================================================
   Interactive IT Troubleshooting & Diagnostics Lab
   Grounded in real-world IT Specialist scenarios (Efir-az MMC, 2021–2025)
   ========================================================================== */

import { showToast } from './interactions.js';

const IT_SCENARIOS = [
  {
    id: 'dns',
    ticketId: 'INC-2401',
    category: 'DNS · LAN/WAN',
    priority: 'High',
    title: 'Browser fails on internal & external hostnames',
    summary:
      'A workstation on the office LAN can ping 8.8.8.8 directly, but cannot open intranet tools or public websites by domain name.',
    impact: '1 user blocked on web portals · VLAN 10',
    commands: [
      {
        cmd: 'ping 8.8.8.8 -n 2',
        output: `Pinging 8.8.8.8 with 32 bytes of data:
Reply from 8.8.8.8: bytes=32 time=18ms TTL=117
Reply from 8.8.8.8: bytes=32 time=19ms TTL=117
Packets: Sent = 2, Received = 2, Lost = 0 (0% loss)`,
      },
      {
        cmd: 'ipconfig /all | findstr DNS',
        output: `   DNS Servers . . . . . . . . . . . : 10.10.0.99
   Connection-specific DNS Suffix  . : corp.local`,
      },
      {
        cmd: 'nslookup intranet.corp.local',
        output: `DNS request timed out.
    timeout was 2 seconds.
Server:  UnKnown
Address:  10.10.0.99
*** Request to UnKnown timed out`,
      },
    ],
    question: 'Based on the diagnostic output, what is the root cause and best fix?',
    options: [
      {
        id: 'a',
        label: 'Default gateway cable is unplugged — replace workstation NIC.',
        correct: false,
        feedback: 'Ping to 8.8.8.8 succeeded with 0% loss, so Layer 1–3 routing to the internet works.',
      },
      {
        id: 'b',
        label: 'Stale/unreachable DNS server (10.10.0.99) — update DHCP option 006 / DNS to active DC and flush DNS cache.',
        correct: true,
        feedback: 'Correct. IP reachability works while nslookup times out against 10.10.0.99. Pointing DNS to the healthy internal DNS server and running ipconfig /flushdns restores resolution.',
      },
      {
        id: 'c',
        label: 'Windows Firewall is blocking all outbound ICMP traffic.',
        correct: false,
        feedback: 'ICMP ping succeeded cleanly; the failure is specifically domain name resolution.',
      },
    ],
    resolutionNote:
      'INC-2401 Resolved: Updated workstation DNS assignment from unreachable 10.10.0.99 to primary internal DNS server, verified DHCP scope option 006, and ran ipconfig /flushdns. Confirmed intranet and external hostname resolution.',
  },
  {
    id: 'dhcp',
    ticketId: 'INC-2407',
    category: 'DHCP · Switching',
    priority: 'High',
    title: 'Workstation stuck on 169.254.x.x (APIPA)',
    summary:
      'After a floor switch reboot, a desktop shows "No Internet, Secured" and fails to reach any internal server or printer.',
    impact: 'Accounting workstation offline · Floor 2',
    commands: [
      {
        cmd: 'ipconfig /all',
        output: `Ethernet adapter Ethernet0:
   DHCP Enabled. . . . . . . . . . . : Yes
   Autoconfiguration IPv4 Address. . : 169.254.118.42
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :`,
      },
      {
        cmd: 'ipconfig /renew',
        output: `An error occurred while renewing interface Ethernet0 :
unable to contact your DHCP server. Request has timed out.`,
      },
      {
        cmd: 'Get-EventLog -LogName System -Newest 1',
        output: `EventID 1001 · Dhcp-Client
Your computer was not assigned an address from the network (by the DHCP Server).`,
      },
    ],
    question: 'Why did the workstation fall back to 169.254.118.42?',
    options: [
      {
        id: 'a',
        label: 'DHCP requests are not reaching the server (relay/VLAN port or exhausted scope) — verify VLAN/ip helper-address and lease pool.',
        correct: true,
        feedback: 'Correct. 169.254.x.x (APIPA) means the client never received a DHCPOFFER. Checking switch port VLAN/DHCP relay after the reboot and verifying available scope leases isolates the issue.',
      },
      {
        id: 'b',
        label: 'Browser cache is corrupted — reinstall Google Chrome.',
        correct: false,
        feedback: 'The adapter lacks a valid IPv4 address and default gateway; this is a network/DHCP issue.',
      },
      {
        id: 'c',
        label: 'Active Directory password expired on the user account.',
        correct: false,
        feedback: 'DHCP operates at the OS network layer before domain user sign-in.',
      },
    ],
    resolutionNote:
      'INC-2407 Resolved: Verified switch access VLAN assignment and DHCP relay helper after reboot, confirmed active lease availability on Windows DHCP Server, and ran ipconfig /release && ipconfig /renew. Valid IPv4 and gateway restored.',
  },
  {
    id: 'ad',
    ticketId: 'INC-2412',
    category: 'Active Directory',
    priority: 'Medium',
    title: 'Repeated AD account lockouts after password change',
    summary:
      'A domain user updated their password this morning, and their account locks out again every 15 minutes even when typed correctly.',
    impact: '1 employee unable to sign in to email & PC',
    commands: [
      {
        cmd: 'net user e.ali /domain',
        output: `User name                    e.ali
Account active               Locked
Password last set            12/27/2026 09:04:12 AM
Password expires             03/27/2027 09:04:12 AM`,
      },
      {
        cmd: 'Get-WinEvent -FilterHashtable @{Id=4740} -MaxEvents 1',
        output: `Event ID 4740 — A user account was locked out.
Account Name:   e.ali
Caller Computer Name: LAPTOP-FIN04`,
      },
      {
        cmd: 'cmdkey /list (on LAPTOP-FIN04)',
        output: `Target: Domain:target=fileserver.corp.local
    Type: Domain Password
    User: CORP\\e.ali (cached old credential)`,
      },
    ],
    question: 'What is the proper fix so the account stops locking out?',
    options: [
      {
        id: 'a',
        label: 'Disable the Active Directory lockout policy for the whole company.',
        correct: false,
        feedback: 'Disabling lockout policy weakens brute-force protection across the entire domain.',
      },
      {
        id: 'b',
        label: 'Clear stale saved credentials on LAPTOP-FIN04 (Credential Manager / mapped drives / mobile mail) and unlock the AD account.',
        correct: true,
        feedback: 'Correct. Event 4740 traced lockouts directly to LAPTOP-FIN04, and cmdkey revealed stale cached credentials retrying the old password. Clearing them before unlocking stops the loop.',
      },
      {
        id: 'c',
        label: 'Delete and recreate the user account in Active Directory.',
        correct: false,
        feedback: 'Recreating an AD object generates a new SID and breaks file/mailbox permissions.',
      },
    ],
    resolutionNote:
      'INC-2412 Resolved: Traced Event ID 4740 to LAPTOP-FIN04. Cleared outdated domain entries in Windows Credential Manager, refreshed mapped drive authentication, unlocked e.ali in Active Directory, and monitored for 30 minutes with zero repeat lockouts.',
  },
  {
    id: 'vpn',
    ticketId: 'INC-2419',
    category: 'VPN · Routing',
    priority: 'High',
    title: 'VPN connects, but internal file share is unreachable',
    summary:
      'A remote staff member reports the VPN icon shows "Connected", yet \\\\fileserver.corp.local\\docs fails to open.',
    impact: 'Remote user unable to access shared reports',
    commands: [
      {
        cmd: 'route print | findstr 10.10',
        output: `(no matching routes returned for internal subnet 10.10.20.0/24)`,
      },
      {
        cmd: 'Test-NetConnection 10.10.20.15 -Port 445',
        output: `ComputerName     : 10.10.20.15
RemotePort       : 445
InterfaceAlias   : Wi-Fi
TcpTestSucceeded : False`,
      },
      {
        cmd: 'ipconfig /all (VPN Tunnel)',
        output: `PPP adapter Corp-VPN:
   IPv4 Address. . . . . . . . . . . : 172.24.10.18
   DNS Servers . . . . . . . . . . . : (blank)`,
      },
    ],
    question: 'Which root cause explains why traffic ignores the VPN tunnel?',
    options: [
      {
        id: 'a',
        label: 'Missing split-tunnel route to 10.10.20.0/24 and missing internal DNS suffix on VPN profile — push route & DNS from VPN config.',
        correct: true,
        feedback: 'Correct. Test-NetConnection exited via Wi-Fi instead of Corp-VPN because the internal subnet route was absent, and the tunnel had no internal DNS server pushed.',
      },
      {
        id: 'b',
        label: 'User home Wi-Fi speed is too slow for SMB file names.',
        correct: false,
        feedback: 'Even low bandwidth still establishes TCP 445 if routed through the tunnel.',
      },
      {
        id: 'c',
        label: '1C 8.3 license server needs to be restarted.',
        correct: false,
        feedback: 'This failure affects SMB port 445 routing to the file server.',
      },
    ],
    resolutionNote:
      'INC-2419 Resolved: Added missing 10.10.20.0/24 split-tunnel route and internal DNS server push to the Corp-VPN profile. Reconnected client, confirmed TCP 445 connectivity via Test-NetConnection, and verified access to \\\\fileserver.corp.local\\docs.',
  },
  {
    id: 'onec',
    ticketId: 'INC-2425',
    category: '1C 8.3 · Server',
    priority: 'High',
    title: 'Finance team cannot connect to 1C 8.3 database',
    summary:
      'Multiple accountants see "Server cluster is unavailable" when launching the 1C:Enterprise 8.3 thin client.',
    impact: '6 users impacted · Morning close delayed',
    commands: [
      {
        cmd: 'Test-NetConnection 1c-srv01.corp.local -Port 1540',
        output: `ComputerName     : 1c-srv01.corp.local
RemotePort       : 1540
TcpTestSucceeded : False`,
      },
      {
        cmd: 'Get-Service -ComputerName 1c-srv01 "*1C*"',
        output: `Status   Name                           DisplayName
------   ----                           -----------
Stopped  1C:Enterprise 8.3 Server Agent 1C:Enterprise 8.3 Server Agent (x86-64)`,
      },
      {
        cmd: 'Get-PSDrive -PSProvider FileSystem (1c-srv01)',
        output: `Name  Used (GB)  Free (GB)  Root
C          118.4        0.2  C:\\
D          310.0      189.0  D:\\`,
      },
    ],
    question: 'What is the safest corrective action before restarting 1C?',
    options: [
      {
        id: 'a',
        label: 'Reinstall 1C 8.3 client on all 6 accounting desktops.',
        correct: false,
        feedback: 'All users fail because the central server agent stopped, not because of desktop installs.',
      },
      {
        id: 'b',
        label: 'Free disk space on 1c-srv01 system drive C:\\ (0.2 GB free), verify logs, then start the 1C Server Agent service.',
        correct: true,
        feedback: 'Correct. System drive C:\\ is critically full (0.2 GB free), which prevents Windows services and 1C session logs from running reliably. Reclaiming space first prevents immediate crash-loops.',
      },
      {
        id: 'c',
        label: 'Assign static IPs to all accountant laptops.',
        correct: false,
        feedback: 'Client IP addressing did not cause the server agent service to stop.',
      },
    ],
    resolutionNote:
      'INC-2425 Resolved: Identified critically low disk space (0.2 GB) on 1c-srv01 C:\\ drive stopping 1C:Enterprise 8.3 Server Agent. Archived old temp/dump logs to D:\\, freed 24 GB on C:\\, started the service, verified port 1540 listening, and confirmed all 6 users connected.',
  },
  {
    id: 'wifi',
    ticketId: 'INC-2431',
    category: 'Wi-Fi · Access Point',
    priority: 'Medium',
    title: 'Meeting room laptops drop Wi-Fi every few minutes',
    summary:
      'Attendees in Conference Room B experience frequent disconnects and slow video calls on the corporate 5 GHz SSID.',
    impact: 'Meeting room · Intermittent drops',
    commands: [
      {
        cmd: 'netsh wlan show interfaces',
        output: `    SSID                   : Corp-Office-5G
    Channel                : 36
    Signal                 : 44%
    Receive rate (Mbps)    : 54`,
      },
      {
        cmd: 'AP Scan — Conference Room B',
        output: `AP-East-02 (ch 36, 80 MHz): -79 dBm (2 walls away)
AP-West-03 (ch 36, 80 MHz): -66 dBm (co-channel overlap)
AP-RoomB-01: Status = Offline (PoE port link down)`,
      },
      {
        cmd: 'Switch Port Check (Gi1/0/14 -> AP-RoomB-01)',
        output: `Port Gi1/0/14: err-disabled (power-inline fault detected)`,
      },
    ],
    question: 'Why are laptops experiencing weak signal and drops in Room B?',
    options: [
      {
        id: 'a',
        label: 'Room B AP (AP-RoomB-01) lost PoE power, causing clients to roam weakly between distant overlapping ch-36 APs — restore PoE/port and tune channels.',
        correct: true,
        feedback: 'Correct. Clients dropped to -66/-79 dBm with co-channel overlap on channel 36 because the local Room B AP port went err-disabled. Restoring PoE power and separating AP channels resolves both coverage and interference.',
      },
      {
        id: 'b',
        label: 'Users need to turn off Bluetooth mice permanently.',
        correct: false,
        feedback: 'Bluetooth operates on 2.4 GHz; this issue is on 5 GHz channel 36 with an offline AP.',
      },
      {
        id: 'c',
        label: 'Update the Windows wallpaper policy via Group Policy.',
        correct: false,
        feedback: 'Group Policy wallpaper settings are unrelated to wireless AP power.',
      },
    ],
    resolutionNote:
      'INC-2431 Resolved: Inspected switch port Gi1/0/14 feeding AP-RoomB-01, replaced faulty patch cable causing PoE err-disabled state, brought AP online, and reassigned adjacent APs to non-overlapping 5 GHz channels. Signal in Room B improved to -49 dBm.',
  },
];

export function initItTroubleshootLab() {
  const root = document.getElementById('it-troubleshoot-lab');
  if (!root) return;

  const listEl = document.getElementById('it-ticket-list');
  const progressEl = document.getElementById('it-progress-text');
  const ticketMetaEl = document.getElementById('it-ticket-meta');
  const ticketTitleEl = document.getElementById('it-ticket-title');
  const ticketSummaryEl = document.getElementById('it-ticket-summary');
  const commandsWrapEl = document.getElementById('it-commands-wrap');
  const consoleOutEl = document.getElementById('it-console-output');
  const clearConsoleBtn = document.getElementById('it-clear-console-btn');
  const questionEl = document.getElementById('it-diag-question');
  const optionsEl = document.getElementById('it-diag-options');
  const feedbackEl = document.getElementById('it-diag-feedback');
  const copyNoteBtn = document.getElementById('it-copy-note-btn');

  let activeId = IT_SCENARIOS[0].id;
  const resolvedIds = new Set();
  const consoleHistory = new Map();

  const getScenario = (id) => IT_SCENARIOS.find((s) => s.id === id) || IT_SCENARIOS[0];

  const updateProgress = () => {
    if (progressEl) {
      progressEl.textContent = `${resolvedIds.size} / ${IT_SCENARIOS.length} Tickets Resolved`;
    }
  };

  const renderTicketList = () => {
    if (!listEl) return;
    listEl.replaceChildren();

    IT_SCENARIOS.forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isActive = sc.id === activeId;
      const isResolved = resolvedIds.has(sc.id);
      btn.className = `it-ticket-item${isActive ? ' is-active' : ''}${isResolved ? ' is-resolved' : ''}`;
      btn.setAttribute('aria-pressed', String(isActive));

      const top = document.createElement('div');
      top.className = 'it-ticket-item__top';
      const idSpan = document.createElement('span');
      idSpan.className = 'it-ticket-item__id';
      idSpan.textContent = sc.ticketId;

      const statusSpan = document.createElement('span');
      statusSpan.className = `it-ticket-item__state${isResolved ? ' is-done' : ''}`;
      statusSpan.textContent = isResolved ? 'RESOLVED' : sc.priority;

      top.append(idSpan, statusSpan);

      const titleSpan = document.createElement('strong');
      titleSpan.className = 'it-ticket-item__title';
      titleSpan.textContent = sc.title;

      const catSpan = document.createElement('span');
      catSpan.className = 'it-ticket-item__cat';
      catSpan.textContent = sc.category;

      btn.append(top, titleSpan, catSpan);
      btn.addEventListener('click', () => {
        activeId = sc.id;
        renderAll();
      });

      listEl.appendChild(btn);
    });
  };

  const renderConsole = (scenario) => {
    if (!consoleOutEl) return;
    const entries = consoleHistory.get(scenario.id) || [];
    if (entries.length === 0) {
      consoleOutEl.textContent =
        '# Click any diagnostic command above to inspect live workstation/server output...';
      return;
    }
    consoleOutEl.textContent = entries
      .map((entry) => `> ${entry.cmd}\n${entry.output}`)
      .join('\n\n');
  };

  const renderDetail = () => {
    const scenario = getScenario(activeId);

    if (ticketMetaEl) {
      ticketMetaEl.textContent = `${scenario.ticketId} · ${scenario.category} · ${scenario.impact}`;
    }
    if (ticketTitleEl) ticketTitleEl.textContent = scenario.title;
    if (ticketSummaryEl) ticketSummaryEl.textContent = scenario.summary;

    if (commandsWrapEl) {
      commandsWrapEl.replaceChildren();
      scenario.commands.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn--ghost btn--sm it-cmd-btn';
        btn.textContent = item.cmd;
        btn.addEventListener('click', () => {
          const list = consoleHistory.get(scenario.id) || [];
          if (!list.some((e) => e.cmd === item.cmd)) {
            list.push(item);
            consoleHistory.set(scenario.id, list);
          }
          renderConsole(scenario);
        });
        commandsWrapEl.appendChild(btn);
      });
    }

    renderConsole(scenario);

    if (questionEl) questionEl.textContent = scenario.question;
    if (feedbackEl) {
      feedbackEl.textContent = resolvedIds.has(scenario.id)
        ? `Ticket resolved. ${scenario.resolutionNote}`
        : '';
      feedbackEl.className = `it-diag-feedback${resolvedIds.has(scenario.id) ? ' is-pass' : ''}`;
    }

    if (optionsEl) {
      optionsEl.replaceChildren();
      scenario.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'it-option-btn';
        if (resolvedIds.has(scenario.id) && opt.correct) {
          btn.classList.add('is-correct');
        }
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          optionsEl.querySelectorAll('.it-option-btn').forEach((b) => {
            b.classList.remove('is-correct', 'is-wrong');
          });
          if (opt.correct) {
            btn.classList.add('is-correct');
            resolvedIds.add(scenario.id);
            updateProgress();
            renderTicketList();
            if (feedbackEl) {
              feedbackEl.textContent = opt.feedback;
              feedbackEl.className = 'it-diag-feedback is-pass';
            }
            showToast(`${scenario.ticketId} resolved!`);
          } else {
            btn.classList.add('is-wrong');
            if (feedbackEl) {
              feedbackEl.textContent = opt.feedback;
              feedbackEl.className = 'it-diag-feedback is-fail';
            }
          }
        });
        optionsEl.appendChild(btn);
      });
    }
  };

  const renderAll = () => {
    updateProgress();
    renderTicketList();
    renderDetail();
  };

  clearConsoleBtn?.addEventListener('click', () => {
    consoleHistory.delete(activeId);
    renderConsole(getScenario(activeId));
  });

  copyNoteBtn?.addEventListener('click', async () => {
    const scenario = getScenario(activeId);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(scenario.resolutionNote);
      }
      showToast(`Copied resolution note for ${scenario.ticketId}`);
    } catch {
      showToast('Unable to copy resolution note');
    }
  });

  renderAll();
}
