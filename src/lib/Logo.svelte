<script>
	let { height = 44, title = 'JAME' } = $props();
	const uid = $props.id();
	const mid = `jame-moon-${uid}`;
</script>

<svg
	viewBox="0 0 420 200"
	style:height="{height}px"
	style:width="auto"
	role="img"
	aria-label={title}
	xmlns="http://www.w3.org/2000/svg"
>
	<g fill="none" stroke-linecap="round" stroke-linejoin="round">
		<!-- lavender wave (sleep) -->
		<path
			d="M128 146 C170 170 214 172 246 152 C276 133 300 132 330 150 C360 168 392 170 412 156"
			stroke="var(--logo-accent, #c4aecb)"
			stroke-width="6"
		/>
		<!-- J -->
		<path d="M66 78 C82 66 104 62 124 64" stroke="var(--logo-ink, #626788)" stroke-width="8" />
		<path
			d="M122 64 C116 112 104 150 84 170 C66 188 36 190 26 172 C16 154 34 136 64 136 C88 136 108 142 130 148"
			stroke="var(--logo-ink, #626788)"
			stroke-width="10"
		/>
		<!-- A -->
		<path d="M148 146 L180 80 L198 146" stroke="var(--logo-ink, #626788)" stroke-width="10" />
		<path d="M162 124 L192 124" stroke="var(--logo-ink, #626788)" stroke-width="7" />
		<!-- M -->
		<path d="M212 146 L226 82 L246 124 L268 82 L280 140" stroke="var(--logo-ink, #626788)" stroke-width="10" />
		<!-- E -->
		<path
			d="M352 90 C334 76 300 82 298 114 C296 144 330 152 356 132"
			stroke="var(--logo-ink, #626788)"
			stroke-width="10"
		/>
		<path d="M300 114 L334 114" stroke="var(--logo-ink, #626788)" stroke-width="6" />
		<!-- closed eyes -->
		<g stroke="var(--logo-ink, #626788)" stroke-width="2.6">
			<path d="M226 160 Q234 167 242 160 M229 164 L227 168 M234 166 L234 170 M239 164 L241 168" />
			<path d="M252 160 Q260 167 268 160 M255 164 L253 168 M260 166 L260 170 M265 164 L267 168" />
		</g>
	</g>
	<!-- moon + star -->
	<mask id={mid}>
		<rect width="420" height="200" fill="#fff" />
		<circle cx="254" cy="32" r="19" fill="#000" />
	</mask>
	<circle cx="242" cy="40" r="23" fill="var(--logo-accent, #c4aecb)" mask="url(#{mid})" />
	<path
		d="M276 34 Q278 44 286 46 Q278 48 276 58 Q274 48 266 46 Q274 44 276 34 Z"
		fill="var(--logo-ink, #626788)"
	/>
</svg>
