/*!
 * Copyright 2016 The ANTLR Project. All rights reserved.
 * Licensed under the BSD-3-Clause license. See LICENSE file in the project root for license information.
 */

import * as assert from "assert";

import {
	ANTLRInputStream,
	CommonToken,
	ParserRuleContext,
	TerminalNode,
	Trees,
} from "@designliquido/antlr4ts";

class TestRuleContext extends ParserRuleContext {
	private readonly _ruleIndex: number;

	constructor(parent: ParserRuleContext | undefined, invokingStateNumber: number, ruleIndex: number) {
		super(parent, invokingStateNumber);
		this._ruleIndex = ruleIndex;
	}

	public override get ruleIndex(): number {
		return this._ruleIndex;
	}
}

describe("Trees & Runtime Features", () => {
	function buildSampleTree(): {
		root: TestRuleContext;
		childRule: TestRuleContext;
		tokA: CommonToken;
		tokB: CommonToken;
		termA: TerminalNode;
		termB: TerminalNode;
		ruleNames: string[];
	} {
		const ruleNames = ["root", "expr"];
		const root = new TestRuleContext(undefined, -1, 0);
		const childRule = new TestRuleContext(root, 1, 1);

		const tokA = new CommonToken(1, "hello");
		tokA.tokenIndex = 0;
		const tokB = new CommonToken(2, "world");
		tokB.tokenIndex = 1;

		const termA = new TerminalNode(tokA);
		const termB = new TerminalNode(tokB);

		root.addChild(termA);
		root.addChild(childRule);
		childRule.addChild(termB);

		return { root, childRule, tokA, tokB, termA, termB, ruleNames };
	}

	it("Trees.toStringTree and getNodeText", () => {
		const { root, termA, ruleNames } = buildSampleTree();
		assert.strictEqual(Trees.getNodeText(root, ruleNames), "root");
		assert.strictEqual(Trees.getNodeText(termA, ruleNames), "hello");
		assert.strictEqual(Trees.toStringTree(root, ruleNames), "(root hello (expr world))");
	});

	it("Trees.getChildren, getAncestors, and isAncestorOf", () => {
		const { root, childRule, termA, termB } = buildSampleTree();
		assert.deepStrictEqual(Trees.getChildren(root), [termA, childRule]);
		assert.deepStrictEqual(Trees.getAncestors(termB), [root, childRule]);
		assert.strictEqual(Trees.isAncestorOf(childRule, termB), true);
		assert.strictEqual(Trees.isAncestorOf(childRule, termA), false);
	});

	it("Trees.findAllTokenNodes, findAllRuleNodes, getDescendants, and findNodeSuchThat", () => {
		const { root, childRule, termA, termB } = buildSampleTree();
		assert.deepStrictEqual(Trees.findAllTokenNodes(root, 1), [termA]);
		assert.deepStrictEqual(Trees.findAllRuleNodes(root, 1), [childRule]);
		assert.deepStrictEqual(Trees.getDescendants(root), [root, termA, childRule, termB]);
		assert.strictEqual(
			Trees.findNodeSuchThat(root, (node) => node instanceof TerminalNode && node.text === "world"),
			termB,
		);
		assert.strictEqual(
			Trees.findNodeSuchThat(root, () => false),
			undefined,
		);
	});

	it("Trees.getRootOfSubtreeEnclosingRegion and stripChildrenOutOfRange", () => {
		const { root, childRule, tokA, tokB, termB } = buildSampleTree();
		root._start = tokA;
		root._stop = tokB;
		childRule._start = tokB;
		childRule._stop = tokB;

		assert.strictEqual(Trees.getRootOfSubtreeEnclosingRegion(root, 1, 1), childRule);
		assert.strictEqual(Trees.getRootOfSubtreeEnclosingRegion(root, 0, 1), root);

		Trees.stripChildrenOutOfRange(root, childRule, 1, 1);
		assert.strictEqual(Trees.findNodeSuchThat(root, (n) => n === termB), termB);
	});

	it("ParseTree supports Symbol.iterator", () => {
		const { root, childRule, termA, termB } = buildSampleTree();
		assert.deepStrictEqual([...root], [termA, childRule]);
		assert.deepStrictEqual([...childRule], [termB]);
		assert.deepStrictEqual([...termA], []);
	});

	it("CommonToken provides getText() and getType() compatibility methods", () => {
		const token = new CommonToken(42, "abc");
		assert.strictEqual(token.getType(), 42);
		assert.strictEqual(token.getText(), "abc");
	});

	it("ANTLRInputStream strips leading UTF-8 BOM", () => {
		const stream = new ANTLRInputStream("\uFEFFhello");
		assert.strictEqual(stream.size, 5);
		assert.strictEqual(stream.toString(), "hello");
	});
});
